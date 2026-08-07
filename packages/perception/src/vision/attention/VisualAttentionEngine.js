export class VisualAttentionEngine {
    currentROI = null;
    setROI(x, y, w, h) {
        this.currentROI = { x, y, w, h };
        console.log(`ROI shifted to: ${x},${y} ${w}x${h}`);
        // Emit roi.updated
    }
    resetROI() {
        this.currentROI = null;
        console.log('ROI reset to full screen');
        // Emit roi.updated
    }
    getCurrentROI() {
        return this.currentROI;
    }
}
