from pathlib import Path
from .config import settings

# 自动创建文件夹
settings.upload_dir.mkdir(parents=True, exist_ok=True)
settings.pred_dir.mkdir(parents=True, exist_ok=True)

STATIC_DIR = settings.static_dir
PRED_SAVE_DIR = settings.pred_dir
UPLOAD_TMP_DIR = settings.upload_dir