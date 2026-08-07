import threading
import numpy as np
from collections import deque

class AudioRingBuffer:
    """
    Thread-safe Ring Buffer storing raw PCM floating-point audio data.
    """
    def __init__(self, max_seconds: float = 30.0, sample_rate: int = 16000):
        self.sample_rate = sample_rate
        self.max_samples = int(max_seconds * sample_rate)
        self.buffer = deque(maxlen=self.max_samples)
        self.lock = threading.Lock()

    def append(self, samples: np.ndarray):
        with self.lock:
            self.buffer.extend(samples.tolist())

    def get_data(self) -> np.ndarray:
        with self.lock:
            return np.array(list(self.buffer), dtype=np.float32)

    def clear(self):
        with self.lock:
            self.buffer.clear()

    def __len__(self):
        with self.lock:
            return len(self.buffer)
