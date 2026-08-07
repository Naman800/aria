import asyncio
import numpy as np
from fastapi import WebSocket, WebSocketDisconnect
from vad import VoiceActivityDetector
from microphone import MicrophoneStream
from audio_buffer import AudioRingBuffer
from transcriber import FasterWhisperTranscriber

class STTServiceManager:
    """
    FastAPI WebSocket STT Service Manager handling real-time streaming audio & transcripts.
    """
    def __init__(self):
        self.vad = VoiceActivityDetector()
        self.audio_buffer = AudioRingBuffer()
        self.microphone = MicrophoneStream()
        self.transcriber = FasterWhisperTranscriber()
        self.active_websockets = set()
        self.is_speaking = False
        self.speech_chunks = []
        self.silence_chunks_count = 0

    def load(self):
        self.transcriber.load()

    def start_listening(self):
        self.microphone.start(self._on_audio_chunk)

    def pause_listening(self):
        self.microphone.pause()

    def resume_listening(self):
        self.microphone.resume()

    def _on_audio_chunk(self, chunk: np.ndarray):
        self.audio_buffer.append(chunk)

        is_speech = self.vad.is_speech(chunk)
        if is_speech:
            self.speech_chunks.append(chunk)
            self.silence_chunks_count = 0
            if not self.is_speaking:
                self.is_speaking = True
                self._broadcast_event_sync("speech:start", {})
        else:
            if self.is_speaking:
                self.silence_chunks_count += 1
                if self.silence_chunks_count > 15: # ~1 second silence
                    self.is_speaking = False
                    full_audio = np.concatenate(self.speech_chunks) if self.speech_chunks else np.array([], dtype=np.float32)
                    self.speech_chunks.clear()
                    self.silence_chunks_count = 0

                    text = self.transcriber.transcribe(full_audio)
                    if text:
                        self._broadcast_event_sync("speech:final", {"text": text, "confidence": 0.95})
                    self._broadcast_event_sync("speech:end", {})

    def _broadcast_event_sync(self, event_type: str, payload: dict):
        message = {"event": event_type, "payload": payload}
        for ws in list(self.active_websockets):
            try:
                asyncio.run_coroutine_threadsafe(ws.send_json(message), asyncio.get_event_loop())
            except Exception:
                pass

stt_manager = STTServiceManager()
