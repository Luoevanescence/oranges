import uuid, cv2, datetime
from pathlib import Path
from ultralytics import YOLO
from ..core.constants import UPLOAD_TMP_DIR, PRED_SAVE_DIR
from ..models.yolo import model

def save_upload(file_bytes: bytes, filename: str) -> Path:
    tmp_path = UPLOAD_TMP_DIR / f"{uuid.uuid4().hex}_{filename}"
    tmp_path.write_bytes(file_bytes)
    return tmp_path

def predict_on_image(file_path: Path):
    results = model(str(file_path))
    return results[0]

def draw_and_save(result) -> str:
    pred_img = result.plot()
    pred_name = f"pred_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex}.jpg"
    save_path = PRED_SAVE_DIR / pred_name
    cv2.imwrite(str(save_path), pred_img)
    return f"/static/pred_results/{pred_name}"

def format_result(result) -> list:
    preds = []
    for box in result.boxes:
        cls_id = int(box.cls[0])
        preds.append(
            {
                "class_name": model.names[cls_id],
                "confidence": round(float(box.conf[0]), 4),
                "bbox": box.xyxy[0].tolist(),
            }
        )
    return preds