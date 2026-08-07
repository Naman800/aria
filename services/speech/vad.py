import numpy as np

class VoiceActivityDetector:
    """
    Voice Activity Detection (VAD) with Silero VAD / energy-based adaptive threshold fallback.
    Determines whether a frame of audio contains active human speech.
    """
    def __init__(self, sample_rate: int = 16000, threshold: float = 0.5):
        self.sample_rate = sample_rate
        self.threshold = threshold
        self.silero_model = None
        self._init_silero()

    def _init_silero(self):
        try:
            import torch
            model, _ = torch.hub.load(
                repo_or_dir='snakers4/silero-vad',
                model='silero_vad',
                force_reload=False,
                onnx=True
            )
            self.silero_model = model
            print("[VAD] Silero VAD initialized successfully.")
        except Exception as e:
            print(f"[VAD] Silero VAD fallback to adaptive energy threshold: {e}")
            self.silero_model = None

    def is_speech(self, audio_chunk: np.ndarray) -> bool:
        """
        Evaluate whether an audio frame contains active speech.
        """
        if len(audio_chunk) == 0:
            return False

        if self.silero_model is not None:
            try:
                import torch
                tensor = torch.from_numpy(audio_chunk.astype(np.float32))
                confidence = self.silero_model(tensor, self.sample_rate).item()
                return confidence >= self.threshold
            except Exception:
                pass

        # Adaptive Root-Mean-Square (RMS) Energy Fallback
        rms = np.sqrt(np.mean(audio_chunk.astype(np.float32) ** 2))
        return rms > 0.015
