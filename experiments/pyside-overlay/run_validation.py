import sys
import os
import time
import urllib.request
import json
import ctypes
from ctypes import wintypes

from PySide6.QtCore import QUrl, Qt, QPoint, QTimer
from PySide6.QtWidgets import QApplication
from PySide6.QtWebEngineCore import QWebEngineSettings, QWebEnginePage
from PySide6.QtWebEngineWidgets import QWebEngineView

os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = (
    "--enable-gpu-rasterization "
    "--ignore-gpu-blocklist "
    "--enable-accelerated-2d-canvas "
    "--enable-transparent-visuals"
)

OVERLAY_URL = "http://localhost:4000/overlay/index.html"
WINDOW_TITLE = "Aria PySide6 Overlay Prototype (Validation)"

class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
    _fields_ = [
        ("cb", wintypes.DWORD),
        ("PageFaultCount", wintypes.DWORD),
        ("PeakWorkingSetSize", ctypes.c_size_t),
        ("WorkingSetSize", ctypes.c_size_t),
        ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
        ("QuotaPagedPoolUsage", ctypes.c_size_t),
        ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
        ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
        ("PagefileUsage", ctypes.c_size_t),
        ("PeakPagefileUsage", ctypes.c_size_t),
    ]

def get_memory_rss_mb():
    try:
        counters = PROCESS_MEMORY_COUNTERS()
        counters.cb = ctypes.sizeof(PROCESS_MEMORY_COUNTERS)
        handle = ctypes.windll.kernel32.GetCurrentProcess()
        if ctypes.windll.psapi.GetProcessMemoryInfo(handle, ctypes.byref(counters), counters.cb):
            return counters.WorkingSetSize / (1024 * 1024)
    except Exception:
        pass
    return 0.0

class ValidationWebEnginePage(QWebEnginePage):
    def javaScriptConsoleMessage(self, level, message, lineNumber, sourceID):
        print(f"[JS {level.name}] Line {lineNumber} in {sourceID}: {message}", flush=True)

class TransparentOverlayWindow(QWebEngineView):
    def __init__(self):
        super().__init__()
        self.setPage(ValidationWebEnginePage(self))
        self.drag_position = QPoint()

        self.setWindowTitle(WINDOW_TITLE)
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint |
            Qt.WindowType.WindowStaysOnTopHint |
            Qt.WindowType.Tool
        )
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground, True)
        self.page().setBackgroundColor(Qt.GlobalColor.transparent)

        settings = self.page().settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls, True)

        self.load(QUrl(OVERLAY_URL))
        self.resize(400, 600)

        self.telemetry_timer = QTimer(self)
        self.telemetry_timer.setInterval(2000)
        self.telemetry_timer.timeout.connect(self.log_status)
        self.telemetry_timer.start()

    def log_status(self):
        mem = get_memory_rss_mb()
        print(f"[Telemetry] Process RSS: {mem:.2f} MB", flush=True)

def main():
    print("=== PySide6 POC Validation Suite Starting ===", flush=True)

    # 1. HTTP Endpoint Check
    try:
        req = urllib.request.urlopen(OVERLAY_URL)
        print(f"[Check 2] HTTP Status: {req.status} OK", flush=True)
    except Exception as e:
        print(f"[Check 2 FAIL] Could not reach overlay URL: {e}", flush=True)

    app = QApplication(sys.argv)
    app.setHighDpiScaleFactorRoundingPolicy(
        Qt.HighDpiScaleFactorRoundingPolicy.PassThrough
    )

    overlay = TransparentOverlayWindow()
    overlay.show()
    print("[Check 1] Window opened successfully.", flush=True)

    # Automatically close after 12 seconds of runtime validation
    QTimer.singleShot(12000, app.quit)
    sys.exit(app.exec())

if __name__ == "__main__":
    main()
