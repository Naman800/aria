import { spawn, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import * as yaml from 'js-yaml';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { Runtime } from '../Runtime';
import { CharacterCore } from '@aria/character-core';
import { MemorySystem } from '@aria/memory';
import { EmotionEngine } from '@aria/emotion';
import { PerformanceDirector } from '@aria/performance-director';
import { ConversationDirector } from '@aria/conversation-director';
import { ContextBuilder } from '@aria/context-builder';
import { LLMGateway } from '@aria/llm-gateway';
import { SpeechDirector, KokoroProvider } from '@aria/speech-director';
import { AnimationDirector } from '@aria/animation-director';
import { RuntimeCoordinator } from '@aria/live2d-runtime';
import { BrowserKernel, MockBrowserProvider } from '@aria/browser';
import { ComputerControlKernel, WorkspaceManager, PermissionEngine, MouseController, KeyboardController, AuthorityManager, MockWindowsProvider, } from '@aria/computer-control';
import { StreamingManager, MockProvider } from '@aria/streaming';
export class RuntimeOrchestrator {
    state = 'STOPPED';
    runtime;
    context = null;
    // Process handle for Python speech service
    speechProcess = null;
    // Instantiated Subsystems
    characterCore;
    memorySystem;
    emotionEngine;
    performanceDirector;
    conversationDirector;
    contextBuilder;
    llmGateway;
    speechDirector;
    animationDirector;
    live2dCoordinator;
    browserKernel;
    computerKernel;
    streamingManager;
    // Avatar Configuration state
    currentAvatarConfig = { renderer: 'live2d', character: 'alexia', outfit: 'default' };
    // Health Map
    healthMap = new Map();
    // Diagnostic timers
    startedAt = 0;
    startupDurationMs = 0;
    // Presentation Layer
    wss = null;
    frameTickInterval = null;
    overlayProcess = null;
    constructor(options) {
        this.runtime = new Runtime(options);
        this.state = 'INITIALIZING';
    }
    getState() {
        return this.state;
    }
    getContext() {
        if (!this.context) {
            throw new Error('RuntimeContext not available. Run start() first.');
        }
        return this.context;
    }
    getHealthStatus() {
        return Array.from(this.healthMap.values());
    }
    getDashboardStatus() {
        const memory = process.memoryUsage();
        return {
            uptimeSeconds: this.startedAt ? Math.floor((Date.now() - this.startedAt) / 1000) : 0,
            memoryUsage: {
                rss: `${Math.round(memory.rss / 1024 / 1024)} MB`,
                heapUsed: `${Math.round(memory.heapUsed / 1024 / 1024)} MB`,
                heapTotal: `${Math.round(memory.heapTotal / 1024 / 1024)} MB`
            },
            cpuUsage: process.cpuUsage(),
            state: this.state,
            startupDurationMs: this.startupDurationMs,
            version: '0.1.0-alpha',
            subsystems: this.getHealthStatus(),
        };
    }
    async start() {
        const startTime = Date.now();
        this.startedAt = startTime;
        // 1. Initialize Base Runtime (loads config, env, logger, eventbus)
        await this.runtime.start();
        this.context = this.runtime.getContext();
        const logger = this.context.logger;
        this.state = 'STARTING';
        logger.info('RuntimeOrchestrator starting up...');
        // Load Mocks for Character Identity
        const defaultIdentity = {
            fullName: 'Aria Perform',
            stageName: 'Aria',
            age: 'Early 20s',
            culture: 'Indian-Global',
            languages: ['English', 'Hindi', 'Hinglish'],
            values: ['Respect Viewers', 'Entertainment First'],
            longTermDreams: ['Build cozy community'],
        };
        const defaultEmergent = {
            favoriteGames: ['Silent Hill'],
            favoriteGenres: ['Horror'],
            favoriteCreators: ['CreatorX'],
            catchphrases: ['Kya baat kar rahe ho?'],
            emojis: ['✨'],
            streamRituals: ['Intro Sway'],
        };
        try {
            // ── 2. Initialize Character Core ──
            logger.info('Initializing Character Core...');
            this.characterCore = new CharacterCore(defaultIdentity, defaultEmergent);
            this.healthMap.set('CharacterCore', { name: 'CharacterCore', status: 'healthy' });
            // ── 3. Initialize Memory System ──
            logger.info('Initializing Memory System...');
            this.memorySystem = new MemorySystem();
            this.healthMap.set('MemorySystem', { name: 'MemorySystem', status: 'healthy' });
            // ── 4. Initialize Emotion Engine ──
            logger.info('Initializing Emotion Engine...');
            this.emotionEngine = new EmotionEngine({ format: 'just_chatting' });
            this.healthMap.set('EmotionEngine', { name: 'EmotionEngine', status: 'healthy' });
            // ── 5. Initialize Performance Director ──
            logger.info('Initializing Performance Director...');
            this.performanceDirector = new PerformanceDirector();
            this.healthMap.set('PerformanceDirector', { name: 'PerformanceDirector', status: 'healthy' });
            // ── 6. Initialize Conversation Director ──
            logger.info('Initializing Conversation Director...');
            this.conversationDirector = new ConversationDirector();
            this.healthMap.set('ConversationDirector', { name: 'ConversationDirector', status: 'healthy' });
            // ── 7. Initialize Context Builder ──
            logger.info('Initializing Context Builder...');
            this.contextBuilder = new ContextBuilder();
            this.healthMap.set('ContextBuilder', { name: 'ContextBuilder', status: 'healthy' });
            // ── 8. Initialize LLM Gateway ──
            logger.info('Initializing LLM Gateway...');
            this.llmGateway = new LLMGateway();
            this.healthMap.set('LLMGateway', { name: 'LLMGateway', status: 'healthy' });
            // ── 9. Launch Local Kokoro Speech Service ──
            logger.info('Launching Speech Service...');
            const host = this.context.speechConfig.host;
            const port = this.context.speechConfig.port;
            await this.launchSpeechService(host, port);
            // ── 10. Initialize Speech Director (with Kokoro Provider dependency injected) ──
            logger.info('Initializing Speech Director...');
            this.speechDirector = new SpeechDirector({
                kokoroUrl: `http://${host}:${port}`
            });
            this.speechDirector.registry.register(new KokoroProvider(`http://${host}:${port}`));
            this.healthMap.set('SpeechDirector', { name: 'SpeechDirector', status: 'healthy' });
            // ── 11. Initialize Animation Director ──
            logger.info('Initializing Animation Director...');
            this.animationDirector = new AnimationDirector();
            this.animationDirector.start();
            this.healthMap.set('AnimationDirector', { name: 'AnimationDirector', status: 'healthy' });
            // ── 12. Load Live2D Model ──
            logger.info('Loading Live2D model...');
            this.live2dCoordinator = new RuntimeCoordinator();
            const avatarConfig = this.context.config.avatar || { renderer: 'live2d', character: 'alexia', outfit: 'default' };
            const characterId = avatarConfig.character || 'alexia';
            const outfitId = avatarConfig.outfit || 'default';
            // Resolve manifest filename by reading metadata.yaml
            let manifestFilename = `${characterId}.model3.json`;
            const characterMetaPath = path.resolve(`assets/live2d/${characterId}/metadata.yaml`);
            if (fs.existsSync(characterMetaPath)) {
                try {
                    const meta = yaml.load(fs.readFileSync(characterMetaPath, 'utf8'));
                    if (meta?.outfits?.[outfitId]?.modelFile) {
                        manifestFilename = meta.outfits[outfitId].modelFile;
                    }
                    else {
                        // Scan folder for any *.model3.json as a fallback
                        const outfitDir = path.resolve(`assets/live2d/${characterId}/${outfitId}`);
                        if (fs.existsSync(outfitDir)) {
                            const files = fs.readdirSync(outfitDir);
                            const found = files.find(f => f.endsWith('.model3.json'));
                            if (found)
                                manifestFilename = found;
                        }
                    }
                }
                catch (e) {
                    logger.warn(`Failed to parse metadata when resolving model path:`, {}, e instanceof Error ? e : undefined);
                }
            }
            const defaultModelPath = path.resolve(`assets/live2d/${characterId}/${outfitId}/${manifestFilename}`);
            let modelPath = this.context.config.modelPath;
            if (!modelPath || !modelPath.endsWith('.model3.json')) {
                modelPath = defaultModelPath;
            }
            const modelDir = path.dirname(modelPath);
            const modelId = path.basename(modelPath, '.model3.json'); // use the manifest name as model identifier
            try {
                if (!fs.existsSync(modelPath)) {
                    // Create stub directory and dummy manifest to allow mock boot
                    fs.mkdirSync(modelDir, { recursive: true });
                    fs.writeFileSync(modelPath, '{}');
                    logger.warn(`Live2D Model path not found. Created mockup stub model at: ${modelPath}`);
                }
                await this.live2dCoordinator.boot(modelDir, modelId);
                this.healthMap.set('Live2D', { name: 'Live2D', status: 'healthy', details: { modelPath, modelId } });
            }
            catch (err) {
                logger.error('Failed to boot Live2D Model, proceeding degraded...', err);
                this.healthMap.set('Live2D', { name: 'Live2D', status: 'degraded', details: { error: err.message } });
            }
            // ── 13. Initialize Browser Controller ──
            logger.info('Initializing Browser Controller...');
            try {
                const browserProvider = new MockBrowserProvider();
                this.browserKernel = new BrowserKernel(browserProvider);
                await this.browserKernel.launch();
                this.healthMap.set('BrowserController', { name: 'BrowserController', status: 'healthy' });
            }
            catch (err) {
                logger.error('Failed to start Browser controller, proceeding degraded...', err);
                this.healthMap.set('BrowserController', { name: 'BrowserController', status: 'degraded' });
            }
            // ── 14. Initialize Computer Controller ──
            logger.info('Initializing Computer Controller...');
            try {
                const workspace = new WorkspaceManager();
                const permissions = new PermissionEngine();
                const osal = new MockWindowsProvider();
                const mouse = new MouseController(osal);
                const keyboard = new KeyboardController(osal);
                const authority = new AuthorityManager();
                this.computerKernel = new ComputerControlKernel(workspace, permissions, mouse, keyboard, authority);
                this.healthMap.set('ComputerController', { name: 'ComputerController', status: 'healthy' });
            }
            catch (err) {
                logger.error('Failed to start Computer Controller, proceeding degraded...', err);
                this.healthMap.set('ComputerController', { name: 'ComputerController', status: 'degraded' });
            }
            // ── 15. Initialize Streaming Integrations ──
            logger.info('Initializing Streaming Integrations...');
            try {
                const mockCredentials = {
                    getCredentials: async () => ({
                        accessToken: 'mock-token',
                        clientId: 'mock-client-id',
                        expiresAt: Date.now() + 3600000
                    }),
                    refreshCredentials: async () => ({
                        accessToken: 'mock-token',
                        clientId: 'mock-client-id',
                        expiresAt: Date.now() + 3600000
                    }),
                    reportExpiration: () => { }
                };
                this.streamingManager = new StreamingManager(mockCredentials, this.context.eventBus);
                await this.streamingManager.registerProvider('mock-session', new MockProvider());
                await this.streamingManager.startAll();
                this.healthMap.set('StreamingIntegrations', { name: 'StreamingIntegrations', status: 'healthy' });
            }
            catch (err) {
                logger.error('Failed to start Streaming integrations, proceeding degraded...', {}, err instanceof Error ? err : new Error(String(err)));
                this.healthMap.set('StreamingIntegrations', { name: 'StreamingIntegrations', status: 'degraded' });
            }
            // ── 16. Start WebSocket Server + 60 FPS Frame Ticker ──
            logger.info('Starting WebSocket presentation server on port 4000...');
            try {
                this.startPresentationLayer(logger);
                this.healthMap.set('PresentationLayer', { name: 'PresentationLayer', status: 'healthy', details: { port: 4000 } });
            }
            catch (err) {
                logger.error('Failed to start presentation layer, proceeding degraded...', err);
                this.healthMap.set('PresentationLayer', { name: 'PresentationLayer', status: 'degraded' });
            }
            // Creator Studio Connection is healthy (Studio connects externally)
            this.healthMap.set('CreatorStudioConnection', { name: 'CreatorStudioConnection', status: 'healthy', details: { mode: 'external' } });
            this.startupDurationMs = Date.now() - startTime;
            this.state = 'READY';
            logger.info('All subsystems initialized successfully.', { startupDurationMs: this.startupDurationMs });
            this.state = 'RUNNING';
            // Launch Desktop Overlay application
            try {
                this.launchAriaOverlay(logger);
            }
            catch (err) {
                logger.error('Failed to launch Desktop Overlay, proceeding headless...', err);
            }
        }
        catch (err) {
            this.state = 'STOPPED';
            logger.error('Critical initialization failure in sequencing:', {}, err instanceof Error ? err : new Error(String(err)));
            throw err;
        }
    }
    async shutdown() {
        if (this.state === 'SHUTTING_DOWN' || this.state === 'STOPPED')
            return;
        this.state = 'SHUTTING_DOWN';
        const logger = this.context?.logger ?? console;
        logger.info('Graceful shutdown initiated. Terminating background workers...');
        // 1. Interrupt active speech
        try {
            if (this.speechDirector) {
                this.speechDirector.interrupt(0); // SYSTEM level clear
                this.speechDirector.endSession();
                logger.info('Flushed speech queues.');
            }
        }
        catch (e) {
            logger.error('Error stopping speech during shutdown:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        // 2. Disconnect streaming sessions
        try {
            if (this.streamingManager) {
                await this.streamingManager.stopAll();
                logger.info('Disconnected streaming integrations.');
            }
        }
        catch (e) {
            logger.error('Error disconnecting streaming sessions:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        // 3. Close browser sessions
        try {
            if (this.browserKernel) {
                await this.browserKernel.shutdown();
                logger.info('Closed browser sessions.');
            }
        }
        catch (e) {
            logger.error('Error closing browser:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        // 4. Terminate Python speech service
        try {
            if (this.speechProcess) {
                logger.info('Terminating Python speech service process...');
                this.speechProcess.kill('SIGTERM');
                await new Promise((resolve) => setTimeout(resolve, 500));
                if (this.speechProcess) {
                    this.speechProcess.kill('SIGKILL');
                }
            }
        }
        catch (e) {
            logger.error('Error killing Python speech process:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        // 5. Stop WebSocket server and frame ticker
        try {
            if (this.frameTickInterval) {
                clearInterval(this.frameTickInterval);
                this.frameTickInterval = null;
                logger.info('Frame tick interval cleared.');
            }
            if (this.wss) {
                this.wss.close();
                this.wss = null;
                logger.info('WebSocket server closed.');
            }
        }
        catch (e) {
            logger.error('Error stopping WebSocket server:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        // Kill Desktop Overlay application
        try {
            this.killAriaOverlay(logger);
        }
        catch (err) {
            logger.error('Error killing overlay process:', {}, err);
        }
        // 7. Shutdown inner runtime (which disposes bus listeners and emits runtime:shutdown)
        try {
            if (this.runtime) {
                await this.runtime.stop();
            }
        }
        catch (e) {
            logger.error('Error stopping core runtime:', {}, e instanceof Error ? e : new Error(String(e)));
        }
        this.state = 'STOPPED';
        logger.info('Graceful shutdown completed successfully. Clean exit.');
    }
    // ── Presentation Layer: WebSocket Server + Frame Ticker ──
    startPresentationLayer(logger) {
        // Create an HTTP server to attach the WebSocket server to
        const httpServer = createServer((req, res) => {
            const url = req.url || '';
            const rootDir = this.getWorkspaceRoot();
            // Serve live2d models
            if (url.startsWith('/assets/live2d/')) {
                const relativePath = decodeURIComponent(url.replace('/assets/live2d/', '').split('?')[0]);
                const filePath = path.resolve(rootDir, 'assets/live2d', relativePath);
                if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    if (filePath.endsWith('.json')) {
                        res.setHeader('Content-Type', 'application/json');
                    }
                    else if (filePath.endsWith('.moc3')) {
                        res.setHeader('Content-Type', 'application/octet-stream');
                    }
                    else if (filePath.endsWith('.png')) {
                        res.setHeader('Content-Type', 'image/png');
                    }
                    fs.createReadStream(filePath).pipe(res);
                    return;
                }
            }
            // Serve overlay frontend static assets
            if (url.startsWith('/overlay/')) {
                let relativePath = decodeURIComponent(url.replace('/overlay/', '').split('?')[0]);
                if (!relativePath || relativePath === '') {
                    relativePath = 'index.html';
                }
                const filePath = path.resolve(rootDir, 'apps/aria-overlay/dist', relativePath);
                if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    if (filePath.endsWith('.html')) {
                        res.setHeader('Content-Type', 'text/html');
                    }
                    else if (filePath.endsWith('.js') || filePath.endsWith('.mjs')) {
                        res.setHeader('Content-Type', 'application/javascript');
                    }
                    else if (filePath.endsWith('.css')) {
                        res.setHeader('Content-Type', 'text/css');
                    }
                    else if (filePath.endsWith('.json')) {
                        res.setHeader('Content-Type', 'application/json');
                    }
                    else if (filePath.endsWith('.png')) {
                        res.setHeader('Content-Type', 'image/png');
                    }
                    fs.createReadStream(filePath).pipe(res);
                    return;
                }
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'aria-runtime-ws', port: 4000 }));
        });
        this.wss = new WebSocketServer({ server: httpServer });
        this.wss.on('connection', (ws) => {
            logger.debug('Aria Studio client connected to presentation WebSocket.');
            // Send the list of discovered avatars/skins
            const discoveredAvatars = this.discoverAvatars();
            ws.send(JSON.stringify({
                type: 'avatar:discovery',
                avatars: discoveredAvatars
            }));
            // Send the current avatar configuration upon connection
            ws.send(JSON.stringify({
                type: 'avatar:config',
                config: this.currentAvatarConfig
            }));
            // Listen for runtime switching commands from clients
            ws.on('message', async (data) => {
                try {
                    const msg = JSON.parse(data.toString());
                    if (msg.type === 'avatar:switch') {
                        await this.switchAvatar(msg.renderer, msg.character, msg.outfit);
                    }
                    else if (msg.type === 'overlay:restart') {
                        logger.info('Restarting Avatar Overlay...');
                        this.killAriaOverlay(logger);
                        setTimeout(() => {
                            this.launchAriaOverlay(logger);
                        }, 500);
                    }
                    // Broadcast message to all other connected clients
                    this.wss?.clients.forEach((client) => {
                        if (client !== ws && client.readyState === WebSocket.OPEN) {
                            client.send(data.toString());
                        }
                    });
                }
                catch (e) {
                    logger.error('Error handling WebSocket client message:', {}, e instanceof Error ? e : new Error(String(e)));
                }
            });
            ws.on('close', () => {
                logger.debug('Aria Studio client disconnected from presentation WebSocket.');
            });
            ws.on('error', (err) => {
                logger.error('WebSocket client error:', {}, err);
            });
        });
        httpServer.listen(4000, '127.0.0.1', () => {
            logger.info('Presentation WebSocket server listening on ws://127.0.0.1:4000');
        });
        // 60 FPS frame ticker — tick Live2D and broadcast parameters to all connected clients
        const TARGET_FPS = 60;
        const FRAME_MS = Math.round(1000 / TARGET_FPS);
        this.frameTickInterval = setInterval(() => {
            if (!this.live2dCoordinator || !this.wss)
                return;
            // Drive the Live2D parameter calculation
            this.live2dCoordinator.tick();
            // Only broadcast if there are connected clients
            if (this.wss.clients.size === 0)
                return;
            const params = this.live2dCoordinator.getParameterValues();
            const message = JSON.stringify({ type: 'live2d:frame', params });
            this.wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(message);
                }
            });
        }, FRAME_MS);
    }
    // ── Helper Spawner ──
    async launchSpeechService(host, port) {
        const logger = this.context.logger;
        const url = `http://${host}:${port}`;
        this.healthMap.set('SpeechService', { name: 'SpeechService', status: 'starting' });
        // Try checking if it's already active
        try {
            const res = await fetch(`${url}/health`);
            if (res.ok) {
                const data = (await res.json());
                if (data.status === 'healthy') {
                    logger.info('Speech service is already running.', { url });
                    this.healthMap.set('SpeechService', { name: 'SpeechService', status: 'healthy', details: data });
                    return;
                }
            }
        }
        catch (e) {
            // Not running, proceed
        }
        logger.info('Local speech service not detected. Spawning automatically...', { url });
        let pythonPath = 'C:\\Users\\Naman\\.venv\\Scripts\\python.exe';
        if (!fs.existsSync(pythonPath)) {
            pythonPath = 'python'; // fallback to environment path
        }
        let rootDir = process.cwd();
        if (rootDir.endsWith('aria-runtime') || rootDir.includes('apps')) {
            rootDir = path.resolve(rootDir, '../../');
        }
        const scriptPath = path.resolve(rootDir, 'services/speech/server.py');
        const speechCwd = path.resolve(rootDir, 'services/speech');
        logger.info('Resolving speech service paths...', { rootDir, scriptPath, speechCwd });
        this.speechProcess = spawn(pythonPath, [scriptPath], {
            cwd: speechCwd,
            env: {
                ...process.env,
                SPEECH_HOST: host,
                SPEECH_PORT: String(port),
            },
            stdio: 'pipe',
        });
        this.speechProcess.stdout?.on('data', (data) => {
            logger.debug(`[SpeechService] ${data.toString().trim()}`);
        });
        this.speechProcess.stderr?.on('data', (data) => {
            logger.debug(`[SpeechService Error] ${data.toString().trim()}`);
        });
        this.speechProcess.on('close', (code) => {
            logger.warn('Speech service process closed.', { code });
            this.speechProcess = null;
            if (this.state === 'RUNNING') {
                this.healthMap.set('SpeechService', { name: 'SpeechService', status: 'failed' });
            }
        });
        // Poll /health status
        let attempts = 0;
        const maxAttempts = 30; // 15 seconds
        while (attempts < maxAttempts) {
            if (this.state === 'SHUTTING_DOWN' || this.state === 'STOPPED') {
                throw new Error('Startup aborted during Speech Service launch.');
            }
            try {
                const res = await fetch(`${url}/health`);
                if (res.ok) {
                    const data = (await res.json());
                    if (data.status === 'healthy') {
                        logger.info('Speech service online and healthy.', { url });
                        this.healthMap.set('SpeechService', { name: 'SpeechService', status: 'healthy', details: data });
                        return;
                    }
                }
            }
            catch (e) {
                // Continue waiting
            }
            attempts++;
            await new Promise((resolve) => setTimeout(resolve, 500));
        }
        this.healthMap.set('SpeechService', { name: 'SpeechService', status: 'failed' });
        throw new Error('Speech service failed to start within the timeout period.');
    }
    discoverAvatars() {
        const logger = this.context?.logger ?? console;
        const avatarsPath = path.resolve(this.getWorkspaceRoot(), 'assets/live2d');
        const result = [];
        if (!fs.existsSync(avatarsPath)) {
            return result;
        }
        try {
            const characters = fs.readdirSync(avatarsPath);
            for (const charId of characters) {
                const charDir = path.join(avatarsPath, charId);
                if (!fs.statSync(charDir).isDirectory())
                    continue;
                // Try to read metadata.yaml
                const metaPath = path.join(charDir, 'metadata.yaml');
                let meta = {};
                if (fs.existsSync(metaPath)) {
                    try {
                        meta = yaml.load(fs.readFileSync(metaPath, 'utf8')) || {};
                    }
                    catch (e) {
                        logger.warn(`Failed to parse metadata for ${charId}`, {}, e instanceof Error ? e : undefined);
                    }
                }
                // List outfits by looking at subdirectories inside the character dir
                const outfits = [];
                const subdirs = fs.readdirSync(charDir);
                for (const subdir of subdirs) {
                    const outfitDir = path.join(charDir, subdir);
                    if (!fs.statSync(outfitDir).isDirectory())
                        continue;
                    // Check if there is a model3.json inside the outfit directory
                    const files = fs.readdirSync(outfitDir);
                    const foundModel = files.find(f => f.endsWith('.model3.json'));
                    if (foundModel) {
                        const outfitMeta = meta.outfits?.[subdir] || {};
                        outfits.push({
                            id: subdir,
                            name: outfitMeta.name || subdir.charAt(0).toUpperCase() + subdir.slice(1),
                            description: outfitMeta.description || '',
                            modelFile: outfitMeta.modelFile || foundModel
                        });
                    }
                }
                // If no outfits were detected but character has a model3.json at root, treat as default outfit
                if (outfits.length === 0) {
                    const files = fs.readdirSync(charDir);
                    const foundModel = files.find(f => f.endsWith('.model3.json'));
                    if (foundModel) {
                        outfits.push({
                            id: 'default',
                            name: 'Default',
                            description: 'Standard outfit',
                            modelFile: foundModel
                        });
                    }
                }
                result.push({
                    id: charId,
                    name: meta.name || charId.charAt(0).toUpperCase() + charId.slice(1),
                    role: meta.role || 'Default',
                    category: meta.category || 'Production',
                    description: meta.description || '',
                    outfits
                });
            }
        }
        catch (err) {
            logger.error('Error during avatar discovery:', {}, err instanceof Error ? err : new Error(String(err)));
        }
        return result;
    }
    async switchAvatar(renderer, character, outfit) {
        if (!this.context)
            return;
        const logger = this.context.logger;
        const oldAvatar = this.context.config.avatar || { renderer: 'live2d', character: 'alexia', outfit: 'default' };
        const oldLabel = `${oldAvatar.character || 'alexia'}/${oldAvatar.outfit || 'default'}`;
        logger.info(`[Avatar] Switching renderer: ${renderer}, character: ${character}, outfit: ${outfit}`);
        if (renderer === 'live2d') {
            // Resolve manifest filename by reading metadata.yaml
            let manifestFilename = `${character}.model3.json`;
            const rootDir = this.getWorkspaceRoot();
            const characterMetaPath = path.resolve(rootDir, `assets/live2d/${character}/metadata.yaml`);
            if (fs.existsSync(characterMetaPath)) {
                try {
                    const meta = yaml.load(fs.readFileSync(characterMetaPath, 'utf8'));
                    if (meta?.outfits?.[outfit]?.modelFile) {
                        manifestFilename = meta.outfits[outfit].modelFile;
                    }
                    else {
                        // Scan folder for any *.model3.json as a fallback
                        const outfitDir = path.resolve(rootDir, `assets/live2d/${character}/${outfit}`);
                        if (fs.existsSync(outfitDir)) {
                            const files = fs.readdirSync(outfitDir);
                            const found = files.find(f => f.endsWith('.model3.json'));
                            if (found)
                                manifestFilename = found;
                        }
                    }
                }
                catch (e) {
                    logger.warn(`Failed to parse metadata when resolving model path:`, {}, e instanceof Error ? e : undefined);
                }
            }
            const modelPath = path.resolve(rootDir, `assets/live2d/${character}/${outfit}/${manifestFilename}`);
            const modelDir = path.dirname(modelPath);
            const modelId = path.basename(modelPath, '.model3.json');
            try {
                if (!fs.existsSync(modelPath)) {
                    // Auto stub if missing to prevent boot failures
                    fs.mkdirSync(modelDir, { recursive: true });
                    fs.writeFileSync(modelPath, '{}');
                    logger.warn(`Live2D Model path not found. Created mockup stub model at: ${modelPath}`);
                }
                // Re-boot live2dCoordinator with new model
                await this.live2dCoordinator.boot(modelDir, modelId);
                logger.info(`[Avatar] Switched ${oldLabel} → ${character}/${outfit}`);
                logger.info(`[Avatar] Renderer: Live2D`);
                logger.info(`[Avatar] Model: ${character}`);
                logger.info(`[Avatar] Assets Loaded`);
            }
            catch (err) {
                logger.error(`[Avatar] Failed to load ${character}/${outfit}`, err);
                return;
            }
        }
        else {
            logger.info(`[Avatar] Switched ${oldLabel} → Pixi Debug Skin`);
            logger.info(`[Avatar] Renderer: Pixi`);
            logger.info(`[Avatar] Assets Loaded`);
        }
        // Update in-memory configuration
        this.currentAvatarConfig = { renderer, character, outfit };
        try {
            if (this.context && this.context.config) {
                this.context.config = {
                    ...this.context.config,
                    avatar: this.currentAvatarConfig
                };
            }
        }
        catch (e) {
            // Ignore if config object is frozen
        }
        // Broadcast the new configuration to all clients
        const broadcastMsg = JSON.stringify({
            type: 'avatar:config',
            config: this.currentAvatarConfig
        });
        logger.info(`[Avatar] Broadcasting avatar:config update to ${this.wss?.clients.size ?? 0} connected clients:`, this.currentAvatarConfig);
        this.wss?.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(broadcastMsg);
            }
        });
    }
    getWorkspaceRoot() {
        let rootDir = process.cwd();
        if (rootDir.includes('apps') || rootDir.endsWith('aria-runtime')) {
            rootDir = path.resolve(rootDir, '../../');
        }
        return rootDir;
    }
    launchAriaOverlay(logger) {
        if (this.overlayProcess) {
            logger.warn('Avatar Overlay is already running. Terminating previous instance first...');
            this.killAriaOverlay(logger);
        }
        const rootDir = this.getWorkspaceRoot();
        logger.info('Spawning Desktop Avatar Overlay (Python pywebview)...');
        const pythonExe = process.env.PYTHON || 'python';
        const scriptPath = path.resolve(rootDir, 'apps/aria-overlay/main.py');
        try {
            this.overlayProcess = spawn(pythonExe, ['-u', scriptPath], {
                cwd: path.resolve(rootDir, 'apps/aria-overlay'),
                env: { ...process.env, WEBVIEW2_DEFAULT_BACKGROUND_COLOR: '00000000' },
                stdio: 'ignore'
            });
            this.overlayProcess.on('close', (code) => {
                logger.warn('Desktop Avatar Overlay process closed.', { code });
                this.overlayProcess = null;
            });
        }
        catch (err) {
            logger.error('Failed to spawn Desktop Avatar Overlay:', {}, err);
            this.overlayProcess = null;
        }
    }
    killAriaOverlay(logger) {
        if (this.overlayProcess) {
            logger.info('Terminating Desktop Avatar Overlay...');
            try {
                if (process.platform === 'win32' && this.overlayProcess.pid) {
                    execSync(`taskkill /F /T /PID ${this.overlayProcess.pid}`, { stdio: 'ignore' });
                }
                else {
                    this.overlayProcess.kill('SIGTERM');
                }
            }
            catch (e) {
                // Process might already be dead
            }
            this.overlayProcess = null;
        }
    }
}
