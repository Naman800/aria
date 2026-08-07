import { AnimationPriority } from '@aria/contracts';
export class HeadBobController {
    id = 'HeadBobController';
    headAngleZ = -1;
    constructor(registry) {
        this.headAngleZ = registry.getIndex('ParamAngleZ') ?? -1;
    }
    tick(clock, mixer) {
        if (this.headAngleZ === -1)
            return;
        // Very subtle idle bob
        const t = clock.totalRuntime / 1000.0;
        const val = Math.sin(t * Math.PI * 2 * 0.1) * 2.0; // +/- 2 degrees
        mixer.applyTarget({
            index: this.headAngleZ,
            value: val,
            priority: AnimationPriority.IDLE,
            blendMode: 'Add'
        });
    }
}
