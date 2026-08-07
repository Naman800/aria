# Aria Local Speech Service (Kokoro ONNX)

This is a lightweight local FastAPI microservice responsible for text-to-speech synthesis using **Kokoro ONNX**.

## Requirements

The service runs inside the Python virtual environment:
- `fastapi`
- `uvicorn`
- `pyyaml`
- `kokoro-onnx`
- `onnxruntime`
- `numpy`

## Structure

- `server.py`: Main FastAPI server exposing speak, stop, health, and voices endpoints.
- `kokoro_service.py`: Wrapper around the Kokoro ONNX engine.
- `config.py`: Local configuration resolver.
- `voice_config.yaml`: Default voice config settings.

## Running Locally

To start the service on `http://127.0.0.1:5002`:
```bash
C:\Users\Naman\.venv\Scripts\python services/speech/server.py
```

## API Endpoints

- `GET /health`: Get service status and model diagnostics.
- `GET /voices`: List all available voices in the model.
- `POST /preload`: Preload model and voice libraries.
- `POST /speak`: Synthesize text. Accepts JSON body:
  ```json
  {
    "text": "Hello world",
    "voice": "af_sarah",
    "speed": 1.0,
    "pitch": 0.0,
    "volume": 1.0,
    "pause_length": 1.0
  }
  ```
- `POST /stop`: Immediately interrupts active synthesis requests.
