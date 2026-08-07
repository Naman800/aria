import numpy as np

class FasterWhisperTranscriber:
    """
    Speech Transcriber powered by CTranslate2 Faster-Whisper.
    Supports tiny, base, small models with int8 quantization.
    """
    def __init__(self, model_size: str = "base", device: str = "cpu", compute_type: str = "int8"):
        self.model_size = model_size
        self.device = device
        self.compute_type = compute_type
        self.model = None
        self.is_loaded = False

    def load(self):
        try:
            from faster_whisper import WhisperModel
            print(f"[FasterWhisper] Loading model '{self.model_size}' (device={self.device}, compute_type={self.compute_type})...")
            self.model = WhisperModel(self.model_size, device=self.device, compute_type=self.compute_type)
            self.is_loaded = True
            print("[FasterWhisper] Model loaded successfully.")
        except Exception as e:
            print(f"[FasterWhisper Warning] Model load fallback to mock transcriber: {e}")
            self.is_loaded = False

    def transcribe(self, audio: np.ndarray, language: str = "en") -> str:
        if len(audio) == 0:
            return ""

        if self.is_loaded and self.model is not None:
            try:
                segments, _ = self.model.transcribe(audio, language=language, beam_size=1)
                text = " ".join([seg.text.strip() for seg in segments]).strip()
                return text
            except Exception as e:
                print(f"[FasterWhisper Error]: {e}")
                return ""

        return ""
