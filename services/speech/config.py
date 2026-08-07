import os
import yaml

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Fallback to local assets if env variables are not specified
MODEL_PATH = os.environ.get("KOKORO_MODEL_PATH", os.path.join(BASE_DIR, "assets", "speech", "kokoro-v1.0.onnx"))
VOICES_PATH = os.environ.get("KOKORO_VOICES_PATH", os.path.join(BASE_DIR, "assets", "speech", "voices-v1.0.bin"))

VOICE_CONFIG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice_config.yaml")

def get_default_voice_config():
    if os.path.exists(VOICE_CONFIG_PATH):
        with open(VOICE_CONFIG_PATH, "r") as f:
            return yaml.safe_load(f).get("voice", {})
    return {
        "id": "af_sarah",
        "speed": 1.0,
        "language": "en-us",
        "sampleRate": 24000
    }
