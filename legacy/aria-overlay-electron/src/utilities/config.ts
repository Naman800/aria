export interface OverlayConfig {
  width: number;
  height: number;
  wsUrl: string;
  defaultCharacter: string;
  defaultOutfit: string;
  reconnectIntervalMs: number;
}

export const defaultConfig: OverlayConfig = {
  width: 400,
  height: 600,
  wsUrl: 'ws://127.0.0.1:4000',
  defaultCharacter: 'alexia',
  defaultOutfit: 'default',
  reconnectIntervalMs: 2000
};
