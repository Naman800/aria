import { IEmergencyOverrideSystem, IAuthorityManager } from '../interfaces';

export class EmergencyOverrideSystem implements IEmergencyOverrideSystem {
  private kernelRef: any;
  private authorityManager: IAuthorityManager;

  constructor(kernel: any, authorityManager: IAuthorityManager) {
    this.kernelRef = kernel;
    this.authorityManager = authorityManager;
  }

  public monitorHardwareInterrupts(): void {
    // Hook into global keylogger / mouse movement listener
    console.log('Monitoring hardware for emergency interrupts (e.g., physical mouse movement, CTRL+ALT+PAUSE)');
  }

  public triggerEmergencyStop(): void {
    console.log('Hardware interrupt detected! Revoking Stream Authority.');
    this.authorityManager.revokeStreamAuthority(true); // isEmergency = true
    
    if (this.kernelRef) {
      this.kernelRef.emergencyStop();
    }
  }
}
