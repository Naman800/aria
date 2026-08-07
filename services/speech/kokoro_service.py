import os
import time
from kokoro_onnx import Kokoro
import numpy as np
import io
import wave

class KokoroSpeechService:
    def __init__(self, model_path: str, voices_path: str):
        self.model_path = model_path
        self.voices_path = voices_path
        self.kokoro = None
        self.status = "idle"
        self.model_loaded = False
        self.voices_loaded = False
        self.load_time_ms = 0
        self.inference_latencies = []
        self.stop_requested = False
        
    def load(self):
        if self.model_loaded:
            return
        
        self.status = "loading"
        start_time = time.perf_counter()
        
        if not os.path.exists(self.model_path):
            raise FileNotFoundError(f"Model file not found at {self.model_path}")
        if not os.path.exists(self.voices_path):
            raise FileNotFoundError(f"Voices file not found at {self.voices_path}")
            
        print(f"Loading Kokoro model from {self.model_path}...")
        self.kokoro = Kokoro(self.model_path, self.voices_path)
        
        self.load_time_ms = int((time.perf_counter() - start_time) * 1000)
        self.model_loaded = True
        self.voices_loaded = True
        self.status = "ready"
        print(f"Kokoro model loaded successfully in {self.load_time_ms}ms")

    def stop(self):
        self.stop_requested = True

    def get_available_voices(self):
        if not self.kokoro:
            self.load()
        # Standard voices supported by Kokoro v1.0
        return [
            "af_bella", "af_sarah", "am_adam", "am_michael",
            "bf_emma", "bf_isabella", "bm_george", "bm_lewis"
        ]

    def synthesize(self, text: str, voice: str, speed: float = 1.0, pitch: float = 0.0, volume: float = 1.0, pause_length: float = 1.0) -> bytes:
        if not self.kokoro:
            self.load()
            
        self.stop_requested = False
        start_time = time.perf_counter()
        
        # Partition text by sentences to allow boundary interruption checks
        import re
        sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
        if not sentences:
            sentences = [text]

        all_samples = []
        sample_rate = 24000
        
        for sentence in sentences:
            if self.stop_requested:
                print("Synthesis interrupted!")
                break
                
            samples, rate = self.kokoro.create(
                sentence, 
                voice=voice, 
                speed=speed
            )
            sample_rate = rate
            all_samples.append(samples)
            
        if not all_samples or self.stop_requested:
            raise InterruptedError("Synthesis stopped")

        # Concatenate samples
        samples_concat = np.concatenate(all_samples)
        
        latency = int((time.perf_counter() - start_time) * 1000)
        self.inference_latencies.append(latency)
        
        if len(self.inference_latencies) > 100:
            self.inference_latencies.pop(0)

        # Convert float32 array to int16 PCM
        audio_int16 = (samples_concat * 32767).astype(np.int16)
        
        wav_io = io.BytesIO()
        with wave.open(wav_io, 'wb') as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2) # 16-bit PCM
            wav_file.setframerate(sample_rate)
            wav_file.writeframes(audio_int16.tobytes())
            
        return wav_io.getvalue()
