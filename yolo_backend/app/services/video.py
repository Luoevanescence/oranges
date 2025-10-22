import uuid, cv2, datetime, shutil
from pathlib import Path
from app.core.config import settings
from app.models.yolo import model
import ffmpeg

def save_video(file_bytes: bytes, filename: str) -> Path:
    settings.video_dir.mkdir(parents=True, exist_ok=True)
    tmp_path = settings.video_dir / f"{uuid.uuid4().hex}_{filename}"
    tmp_path.write_bytes(file_bytes)
    return tmp_path

def draw_on_video(input_path: Path) -> str:
    """
    逐帧推理 -> 本地带框新视频 -> 返回静态 URL
    """
    settings.video_out_dir.mkdir(parents=True, exist_ok=True)
    cap = cv2.VideoCapture(str(input_path))
    fps = int(cap.get(cv2.CAP_PROP_FPS))
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    out_name = f"pred_vid_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex}.mp4"
    out_path = settings.video_out_dir / out_name
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(out_path), fourcc, fps, (w, h))

    preds_all = []          # 每帧结果
    frame_id = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        results = model(frame)
        result = results[0]
        pred_img = result.plot()
        writer.write(pred_img)

        # 保存每帧检测框（可选）
        for box in result.boxes:
            preds_all.append({
                "frame": frame_id,
                "class_name": model.names[int(box.cls)],
                "confidence": float(box.conf),
                "bbox": box.xyxy.tolist()
            })
        frame_id += 1

    cap.release()
    writer.release()
    # 👇 新增：验证 out_path 存在且大小不为 0（排除空文件）
    if not out_path.exists():
        raise FileNotFoundError(f"cv2 生成的视频文件不存在：{out_path}")
    if out_path.stat().st_size == 0:
        raise ValueError(f"cv2 生成的视频文件为空（可能写入失败）：{out_path}")
    
   
    # ------------- 关键修改1：使用h264编码（浏览器更兼容） -------------
    # 注意：cv2的h264编码依赖系统环境，若报错可先保留mp4v，重点修复ffmpeg部分
    fourcc = cv2.VideoWriter_fourcc(*"avc1")  # avc1是h264的标准四字符码
    writer = cv2.VideoWriter(str(out_path), fourcc, fps, (w, h))

    # ... （原有逐帧推理、绘制边框的代码不变）
    
    # ------------- 关键修改2：修复ffmpeg命令（强制h264编码+moov前置） -------------
    fast_path = out_path.with_name("fast_" + out_name)
    # 1. 强制视频编码为h264（-c:v libx264），确保兼容性
    # 2. 音频编码设为aac（-c:a aac），避免浏览器不支持音频编码
    # 3. movflags +faststart 前置moov原子，支持边下边播
    ffmpeg.input(str(out_path)).output(
        str(fast_path),
        vcodec="libx264",    # 强制视频用h264编码
        acodec="aac",        # 强制音频用aac编码（若原视频无音频可加 -an 忽略）
        movflags="faststart" # 关键：将moov原子移到文件开头
    ).run(quiet=False)  # 调试时设为False，查看ffmpeg是否报错

    # ------------- 关键修改3：返回ffmpeg处理后的路径 -------------
    # 原代码返回out_path（cv2生成的文件），应改为返回fast_path（ffmpeg优化后的文件）
    return f"/static/video_results/fast_{out_name}", preds_all