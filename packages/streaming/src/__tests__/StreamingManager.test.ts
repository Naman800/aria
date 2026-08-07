import { describe, it, expect, vi } from 'vitest';
import { StreamingManager } from '../manager/StreamingManager';
import { MockProvider } from '../providers/mock/MockProvider';
import { OBSProvider } from '../providers/obs/OBSProvider';
import { ICredentialProvider } from '../authentication/ICredentialProvider';
import { EventBus } from '@aria/events';

describe('StreamingManager', () => {
    it('should register and start multiple providers', async () => {
        const credentials = {} as ICredentialProvider;
        const bus = new EventBus();
        
        const manager = new StreamingManager(credentials, bus);
        
        const mockProvider = new MockProvider();
        const obsProvider = new OBSProvider();

        await manager.registerProvider('session-mock', mockProvider);
        await manager.registerProvider('session-obs', obsProvider);

        expect(manager.getSession('session-mock')).toBeDefined();
        expect(manager.getSession('session-obs')).toBeDefined();

        await manager.startAll();

        const mockHealth = manager.getSession('session-mock')!.getHealth();
        const obsHealth = manager.getSession('session-obs')!.getHealth();

        expect(mockHealth?.connectionState).toBe('CONNECTED');
        expect(obsHealth?.connectionState).toBe('CONNECTED');

        await manager.stopAll();
    });
});
