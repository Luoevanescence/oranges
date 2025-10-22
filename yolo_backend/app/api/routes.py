from fastapi import APIRouter, File, UploadFile, HTTPException,Form
from ..core.config import settings 
from app.services.predict import save_upload, predict_on_image, draw_and_save, format_result
from app.services.video import save_video, draw_on_video
from app.services.stream import decode_frame, predict_one_frame
import os

router = APIRouter(tags=["predict"])

@router.post("/api/predict")
async def predict_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="仅支持图片上传")
    tmp_path = save_upload(await file.read(), file.filename)
    try:
        result = predict_on_image(tmp_path)
        url = draw_and_save(result)
        preds = format_result(result)
    finally:
        os.remove(tmp_path)
    return {
        "status": "success",
        "prediction_image_url": url,
        "predictions": preds,
        "message": f"共检测到 {len(preds)} 个目标",
    }

# ---------- 1. 视频 ----------
@router.post("/api/predict/video")
async def predict_video(file: UploadFile = File(...)):
    ext = file.filename.split(".")[-1].lower()
    if ext not in settings.allowed_video_ext:
        raise HTTPException(status_code=400, detail="不支持的视频格式")
    tmp_path = save_video(await file.read(), file.filename)
    try:
        url, preds = draw_on_video(tmp_path)
    finally:
        os.remove(tmp_path)
    return {"status": "success", "video_url": url, "predictions": preds}

# ---------- 2. 帧流 ----------
@router.post("/api/predict/stream")
async def predict_stream(frame_b64: str = Form(...)):
    """
    前端：canvas.toDataURL('image/jpeg') -> formData.append('frame_b64', dataURL)
    """
    frame = decode_frame(frame_b64)
    boxes = predict_one_frame(frame)
    return {"status": "success", "predictions": boxes}