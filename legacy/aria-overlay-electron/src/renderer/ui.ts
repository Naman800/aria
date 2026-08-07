export function setupOverlayUI(): void {
  const container = document.getElementById('app');
  if (!container) return;

  // Enable click-through by default for transparent areas
  container.addEventListener('mouseenter', () => {
    if (window.electronAPI) {
      window.electronAPI.setIgnoreMouseEvents(false);
    }
  });

  container.addEventListener('mouseleave', () => {
    if (window.electronAPI) {
      window.electronAPI.setIgnoreMouseEvents(true, true);
    }
  });
}

declare global {
  interface Window {
    electronAPI?: {
      setIgnoreMouseEvents: (ignore: boolean, forward?: boolean) => void;
      signalReady: () => void;
      sendHeartbeat: (timestamp: number) => void;
      quitApp: () => void;
    };
  }
}
