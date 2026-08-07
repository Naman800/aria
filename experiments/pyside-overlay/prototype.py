import sys
import os
import time
import ctypes
from ctypes import wintypes
from PySide6.QtCore import QUrl, Qt, QPoint, QTimer
from PySide6.QtWidgets import QApplication
from PySide6.QtWebEngineCore import QWebEngineSettings
from PySide6.QtWebEngineWidgets import QWebEngineView

# Enable Chromium WebGL hardware acceleration flags for PySide6
os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = (
    "--enable-gpu-rasterization "
    "--ignore-gpu-blocklist "
    "--enable-accelerated-2d-canvas "
    "--enable-transparent-visuals"
)

OVERLAY_URL = "http://localhost:4000/overlay/index.html"
WINDOW_TITLE = "Aria PySide6 Overlay Prototype"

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

class TransparentOverlayWindow(QWebEngineView):
    def __init__(self):
        super().__init__()
        self.drag_position = QPoint()
        self.click_through = False

        self.setWindowTitle(WINDOW_TITLE)

        # 1. Window Flags & Attributes for Frameless, Always-On-Top, Transparent Overlay
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint |
            Qt.WindowType.WindowStaysOnTopHint |
            Qt.WindowType.Tool
        )
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground, True)
        self.page().setBackgroundColor(Qt.GlobalColor.transparent)

        # 2. WebEngine Settings (Enable WebGL 1/2, Accelerated 2D Canvas)
        settings = self.page().settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls, True)

        # 3. Load existing overlay page
        self.load(QUrl(OVERLAY_URL))
        self.resize(400, 600)

        # 4. Diagnostic telemetry timer (Memory RSS)
        self.telemetry_timer = QTimer(self)
        self.telemetry_timer.setInterval(5000) # every 5s
        self.telemetry_timer.timeout.connect(self.print_telemetry)
        self.telemetry_timer.start()

    # ── Mouse Drag Handling ──────────────────────────────────────────────────
    def mousePressEvent(self, event):
        if event.button() == Qt.MouseButton.LeftButton:
            self.drag_position = event.globalPosition().toPoint() - self.frameGeometry().topLeft()
            event.accept()
        super().mousePressEvent(event)

    def mouseMoveEvent(self, event):
        if event.buttons() == Qt.MouseButton.LeftButton and not self.drag_position.isNull():
            self.move(event.globalPosition().toPoint() - self.drag_position)
            event.accept()
        super().mouseMoveEvent(event)

    # ── Click-Through Toggle Capability ──────────────────────────────────────
    def toggle_click_through(self):
        self.click_through = not self.click_through
        flags = self.windowFlags()
        if self.click_through:
            flags |= Qt.WindowType.WindowTransparentForInput
            print("[PySide Overlay POC] Click-through ENABLED (mouse clicks pass through)", flush=True)
        else:
            flags &= ~Qt.WindowType.WindowTransparentForInput
            print("[PySide Overlay POC] Click-through DISABLED (mouse clicks captured)", flush=True)

        self.setWindowFlags(flags)
        self.show()

    # ── Telemetry Logging ────────────────────────────────────────────────────
    def print_telemetry(self):
        mem_mb = get_memory_rss_mb()
        print(f"[PySide POC Telemetry] Memory RSS: {mem_mb:.2f} MB", flush=True)

def main():
    app = QApplication(sys.argv)

    # Enable High DPI scaling
    app.setHighDpiScaleFactorRoundingPolicy(
        Qt.HighDpiScaleFactorRoundingPolicy.PassThrough
    )

    overlay = TransparentOverlayWindow()
    overlay.show()

    print("==================================================")
    print("      PySide6 Overlay Prototype Launched         ")
    print("==================================================")
    print(f"  Target URL:      {OVERLAY_URL}")
    print("  Frameless:       YES")
    print("  Transparent:     YES")
    print("  Always-on-top:   YES")
    print("==================================================", flush=True)

    sys.exit(app.exec())

if __name__ == "__main__":
    main()
