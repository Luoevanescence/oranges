import { useState, useRef, useEffect } from "react";
import Loader from "../../components/Loader";
import styles from "./WebcamDetect.module.scss";
// 导入streamFrame接口（确保BASE地址配置正确）
import { streamFrame } from "../../api/yolo";

export default function WebcamDetect() {
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false); // 控制是否持续检测
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const frameIntervalRef = useRef(null); // 存储定时器，用于停止流式上传

  // 1. 开启摄像头：初始化canvas尺寸（与视频一致）
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" } // 优先调用后置摄像头（可选）
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // 视频元数据加载完成后，同步canvas尺寸
        videoRef.current.onloadedmetadata = () => {
          const { videoWidth, videoHeight } = videoRef.current;
          if (canvasRef.current) {
            canvasRef.current.width = videoWidth;
            canvasRef.current.height = videoHeight;
          }
        };
        setStreaming(true);
      }
    } catch (err) {
      console.error("摄像头访问失败：", err);
      alert("请允许摄像头权限后重试（需在HTTPS环境或localhost下使用）");
    }
  };

  // 2. 停止摄像头：清除定时器+停止视频流
  const stopWebcam = () => {
    // 清除流式上传定时器
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    // 停止摄像头轨道
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setStreaming(false);
      setIsDetecting(false);
      setPredictions([]);
      // 清空canvas绘制的检测框
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  // 3. 核心：捕获帧→转base64→流式上传→渲染检测框
  const startStreamDetect = async () => {
    if (!videoRef.current || !streaming) return;

    // 切换检测状态（开始/停止）
    if (isDetecting) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
      setIsDetecting(false);
      setPredictions([]);
      // 清空canvas
      const ctx = canvasRef.current.getContext("2d");
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      return;
    }

    setIsDetecting(true);
    // 每隔300ms上传一帧（平衡性能与实时性，可调整）
    frameIntervalRef.current = setInterval(async () => {
      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        // 步骤1：在canvas上绘制当前视频帧（用于转base64）
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // 步骤2：将canvas帧转为base64（格式：data:image/jpeg;base64,...）
        // 注：后端需split(",")[1]取base64主体，此处保留完整格式
        const base64Frame = canvas.toDataURL("image/jpeg", 0.8); // 0.8为压缩质量，平衡大小与清晰度

        // 步骤3：构造FormData（匹配后端接收格式）
        const formData = new FormData();
        formData.append("frame_b64", base64Frame); // key为"frame"，后端需对应解析

        // 步骤4：调用流式接口上传帧，获取检测结果
        const { data } = await streamFrame(formData);
        setPredictions(data.predictions || []);// 后端返回boxes数组，结构与原模拟数据一致

        // 步骤5：在canvas上绘制检测框（基于后端返回的bbox）
        ctx.clearRect(0, 0, canvas.width, canvas.height); // 清空原帧
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height); // 重新绘制视频帧
        drawDetectionBoxes(ctx, data.boxes || [], canvas.width, canvas.height);

      } catch (err) {
        console.error("流式检测失败：", err);
        // 失败时自动停止检测，避免无限报错
        clearInterval(frameIntervalRef.current);
        frameIntervalRef.current = null;
        setIsDetecting(false);
        setPredictions([]);
      }
    }, 300);
  };

  // 4. 辅助函数：在canvas上绘制检测框
  const drawDetectionBoxes = (ctx, boxes, canvasWidth, canvasHeight) => {
    // 先清空
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(videoRef.current, 0, 0, canvasWidth, canvasHeight);

    boxes.forEach(({ bbox, class_name, confidence }) => {
      // bbox 本身就是 [[x1,y1,x2,y2], ...] ，直接遍历
      bbox.forEach(([x1, y1, x2, y2]) => {
        // 画框
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

        // 画标签
        const label = `${class_name} ${(confidence * 100).toFixed(1)}%`;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        const textWidth = ctx.measureText(label).width;
        ctx.fillRect(x1, y1 - 20, textWidth + 12, 20);
        ctx.fillStyle = '#fff';
        ctx.font = '14px Arial';
        ctx.fillText(label, x1 + 6, y1 - 6);
      });
    });
  };

  // 组件卸载时停止检测+摄像头
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  return (
    <div className={styles["webcam-detect-box"]}>
      <div className={styles["webcam-controls"]}>
        {!streaming ? (
          <button className={styles["control-btn"]} onClick={startWebcam}>
            开启摄像头
          </button>
        ) : (
          <>
            <button
              className={`${styles["control-btn"]} ${styles.stop}`}
              onClick={stopWebcam}
              disabled={loading}
            >
              关闭摄像头
            </button>
            {/* 检测按钮：切换"开始/停止实时检测" */}
            <button
              className={`${styles["control-btn"]} ${isDetecting ? styles.stop : styles.capture}`}
              onClick={startStreamDetect}
              disabled={loading}
            >
              {isDetecting ? "停止检测" : "开始实时检测"}
            </button>
          </>
        )}
      </div>

      <div className={styles["webcam-container"]}>
        {/* 视频流（隐藏，仅用于捕获帧） */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={styles["webcam-feed"]}
          style={{ display: streaming ? "block" : "none" }}
        />
        {/* 画布（显示视频帧+检测框，用户实际看到的画面） */}
        <canvas
          ref={canvasRef}
          className={styles["overlay-canvas"]}
          style={{ display: streaming ? "block" : "none" }}
        />
        {/* 未开启摄像头时显示提示 */}
        {!streaming && (
          <div className={styles["webcam-placeholder"]}>
            请点击"开启摄像头"开始检测
          </div>
        )}
      </div>

      {/* 检测结果面板（与原样式一致） */}
      {predictions.length > 0 && (
        <div className={styles["predictions-panel"]}>
          <h3 className={styles["panel-title"]}>实时检测结果</h3>
          <ul className={styles["pred-list"]}>
            {predictions.map((p, i) => (
              <li key={i} className={styles["pred-item"]}>
                <span className={styles.label}>{p.class_name}</span>
                <span className={styles.conf}>{(p.confidence * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}