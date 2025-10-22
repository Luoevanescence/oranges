from pathlib import Path
from pydantic_settings import BaseSettings
import yaml

YAML_PATH = Path(__file__).resolve().parent.parent / "configs" / "config.yaml"

def load_yaml():
    with open(YAML_PATH, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

yaml_data = load_yaml()

class Settings(BaseSettings):
    # 模型
    model_dir: str = yaml_data["model_dir"]
    model_conf: float = yaml_data["model_conf_threshold"]
    model_iou: float = yaml_data["model_iou_threshold"]
    # 服务器
    host: str = yaml_data["host"]
    port: int = yaml_data["port"]
    reload: bool = yaml_data["reload"]
    # 路径
    static_dir: Path = Path(yaml_data["static_dir"])
    upload_dir: Path = Path(yaml_data["upload_dir"])
    pred_dir: Path = Path(yaml_data["pred_dir"])
    video_dir: Path = Path(yaml_data["video_dir"])
    video_out_dir: Path = Path(yaml_data["video_out_dir"])
    allowed_video_ext: list = yaml_data["allowed_video_ext"]
    # CORS
    cors_origins: list = yaml_data["cors_origins"]

    class Config:
        case_sensitive = False

settings = Settings()