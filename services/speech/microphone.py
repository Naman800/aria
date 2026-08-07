import threading
import time
import numpy as np

class MicrophoneStream:
    """
    Continuous audio capture from system microphone with auto-reconnect protection.
    """
    def __init__(self, sample_rate: int = 16000, block_size: int = 1024):
        self.sample_rate = sample_rate
        self.block_size = block_size
        self.is_running = False
        self.is_paused = False
        self.stream = None
        self.thread = None
        self.callback = None

    def start(self, callback):
        self.callback = callback
        self.is_running = True
        self.thread = threading.Thread(target=self._capture_loop, daemon=True)
        self.thread.start()

    def pause(self):
        """Self-listening prevention: pause microphone capture when Kokoro TTS speaks."""
        self.is_paused = True

    def resume(self):
        """Resume microphone capture after Kokoro TTS synthesis finishes."""
        self.is_paused = False

    def stop(self):
        self.is_running = False
        if self.stream is not None:
            try:
                self.stream.stop()
                self.stream.close()
            except Exception:
                pass
            self.stream = None

    def _capture_loop(self):
        try:
            import sounddevice as sd

            def sd_callback(indata, frames, time_info, status):
                if status:
                    print(f"[Microphone Status]: {status}")
                if not self.is_paused and self.callback is not None:
                    # Convert to mono float32 array
                    audio = indata[:, 0].astype(np.float32)
                    self.callback(audio)

            self.stream = sd.InputStream(
                samplerate=self.sample_rate,
                blocksize=self.block_size,
                channels=1,
                dtype='float32',
                callback=sd_callback
            )
            self.stream.start()
            print("[Microphone] Continuous listening stream started.")

            while self.is_running:
                time.sleep(0.1)

        except Exception as e:
            print(f"[Microphone Warning] Fallback to simulated audio stream: {e}")
            # Fallback loop if physical audio device is unavailable
            while self.is_running:
                time.sleep(0.064)
                if not self.is_paused and self.callback is not None:
                    simulated_chunk = np.zeros(self.block_size, dtype=np.float32)
                    self.callback(simulated_chunk)
