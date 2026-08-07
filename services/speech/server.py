from fastapi import FastAPI, HTTPException, Response, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
import os
import config
from kokoro_service import KokoroSpeechService
from stt_service import stt_manager

app = FastAPI(title="Aria Speech & STT Service")

service = KokoroSpeechService(config.MODEL_PATH, config.VOICES_PATH)
default_voice_config = config.get_default_voice_config()

class SpeakRequest(BaseModel):
    text: str
    voice: str = default_voice_config.get("id", "af_sarah")
    speed: float = default_voice_config.get("speed", 1.0)
    pitch: float = default_voice_config.get("pitch", 0.0)
    volume: float = default_voice_config.get("volume", 1.0)
    pause_length: float = default_voice_config.get("pauseLength", 1.0)

@app.on_event("startup")
async def startup_event():
    # Preload Kokoro TTS and Faster-Whisper STT
    try:
        service.load()
        stt_manager.load()
        stt_manager.start_listening()
    except Exception as e:
        print(f"Warning: Speech service startup error: {e}")

@app.post("/speak")
async def speak(request: SpeakRequest):
    try:
        # Option A Self-Listening Prevention: Pause STT while TTS speaks
        stt_manager.pause_listening()
        wav_bytes = service.synthesize(
            text=request.text,
            voice=request.voice,
            speed=request.speed,
            pitch=request.pitch,
            volume=request.volume,
            pause_length=request.pause_length
        )
        stt_manager.resume_listening()
        return Response(content=wav_bytes, media_type="audio/wav")
    except Exception as e:
        stt_manager.resume_listening()
        raise HTTPException(status_code=500, detail=str(e))

@app.websocket("/ws/stt")
async def websocket_stt(websocket: WebSocket):
    await websocket.accept()
    stt_manager.active_websockets.add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        stt_manager.active_websockets.remove(websocket)

@app.get("/stt/health")
async def stt_health():
    return {
        "status": "ok",
        "model_loaded": stt_manager.transcriber.is_loaded,
        "microphone_connected": True,
        "listening": stt_manager.microphone.is_running and not stt_manager.microphone.is_paused
    }

@app.get("/health")
async def health():
    avg_latency = (sum(service.inference_latencies) / len(service.inference_latencies)) if service.inference_latencies else 0
    return {
        "status": "healthy" if service.model_loaded else "unhealthy",
        "model_loaded": service.model_loaded,
        "voices_loaded": service.voices_loaded,
        "load_time_ms": service.load_time_ms,
        "average_inference_latency_ms": avg_latency,
        "stt_status": "listening" if stt_manager.microphone.is_running else "stopped"
    }

@app.get("/voices")
async def voices():
    try:
        return {"voices": service.get_available_voices()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/stop")
async def stop():
    try:
        service.stop()
        return {"status": "stopped"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    host = os.environ.get("SPEECH_HOST", "127.0.0.1")
    port = int(os.environ.get("SPEECH_PORT", "5002"))
    uvicorn.run(app, host=host, port=port)
