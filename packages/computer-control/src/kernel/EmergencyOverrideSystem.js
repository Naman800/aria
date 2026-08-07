export class EmergencyOverrideSystem {
    kernelRef;
    authorityManager;
    constructor(kernel, authorityManager) {
        this.kernelRef = kernel;
        this.authorityManager = authorityManager;
    }
    monitorHardwareInterrupts() {
        // Hook into global keylogger / mouse movement listener
        console.log('Monitoring hardware for emergency interrupts (e.g., physical mouse movement, CTRL+ALT+PAUSE)');
    }
    triggerEmergencyStop() {
        console.log('Hardware interrupt detected! Revoking Stream Authority.');
        this.authorityManager.revokeStreamAuthority(true); // isEmergency = true
        if (this.kernelRef) {
            this.kernelRef.emergencyStop();
        }
    }
}
