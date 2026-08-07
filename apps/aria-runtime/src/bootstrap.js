import * as path from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import * as yaml from 'js-yaml';
import { createConfig, platformCredentialsConfigSchema } from '@aria/config';
/**
 * Aria Runtime Bootstrap
 *
 * 1. Loads .env
 * 2. Validates all configuration
 * 3. Injects configuration and starts the runtime
 */
async function bootstrap() {
    // Load variables from .env file into process.env
    dotenv.config();
    dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
    try {
        console.log('Bootstrapping Aria Runtime...');
        // 1. Validate Platform Credentials
        // Even though it's not injected into RuntimeContext yet, we validate it early
        // to catch missing keys on startup.
        createConfig({
            schema: platformCredentialsConfigSchema,
            raw: {
                geminiApiKey: process.env.GEMINI_API_KEY || undefined,
                geminiBaseUrl: process.env.GEMINI_BASE_URL || undefined,
                groqApiKey: process.env.GROQ_API_KEY || undefined,
                groqBaseUrl: process.env.GROQ_BASE_URL || undefined,
                glmApiKey: process.env.GLM_API_KEY || undefined,
                glmBaseUrl: process.env.GLM_BASE_URL || undefined,
                openRouterApiKey: process.env.OPENROUTER_API_KEY || undefined,
                openRouterBaseUrl: process.env.OPENROUTER_BASE_URL || undefined,
                openCodeZenApiKey: process.env.OPENCODEZEN_API_KEY || undefined,
                openCodeZenBaseUrl: process.env.OPENCODEZEN_BASE_URL || undefined,
                nvidiaApiKey: process.env.NVIDIA_API_KEY || undefined,
                nvidiaBaseUrl: process.env.NVIDIA_BASE_URL || undefined,
                ollamaHost: process.env.OLLAMA_HOST || undefined,
                elevenLabsApiKey: process.env.ELEVENLABS_API_KEY || undefined,
                youtubeApiKey: process.env.YOUTUBE_API_KEY || undefined,
                youtubeOAuth: process.env.YOUTUBE_OAUTH || undefined,
                twitchClientId: process.env.TWITCH_CLIENT_ID || undefined,
                twitchClientSecret: process.env.TWITCH_CLIENT_SECRET || undefined,
                twitchToken: process.env.TWITCH_TOKEN || undefined,
                obsHost: process.env.OBS_HOST || undefined,
                obsPort: process.env.OBS_PORT || undefined,
                obsPassword: process.env.OBS_PASSWORD || undefined
            }
        });
        // 2. Validate Runtime and Environment configs natively through the runtime options
        // Load optional avatar configuration from YAML files (if present)
        let avatarConfig = undefined;
        const yamlPaths = [
            path.resolve(process.cwd(), 'avatar.yaml'),
            path.resolve(process.cwd(), 'avatar.config.yaml'),
            path.resolve(process.cwd(), 'config.yaml'),
            path.resolve(process.cwd(), 'apps/aria-runtime/avatar.yaml')
        ];
        for (const yamlPath of yamlPaths) {
            if (fs.existsSync(yamlPath)) {
                try {
                    const fileContents = fs.readFileSync(yamlPath, 'utf8');
                    const parsed = yaml.load(fileContents);
                    if (parsed && parsed.avatar) {
                        avatarConfig = parsed.avatar;
                        console.log(`Loaded avatar configuration from ${yamlPath}`);
                        break;
                    }
                }
                catch (e) {
                    console.warn(`Failed to parse config at ${yamlPath}:`, e);
                }
            }
        }
        // Override or set from environment variables if present
        const envRenderer = process.env.AVATAR_RENDERER || process.env.VITE_AVATAR_RENDERER;
        const envCharacter = process.env.AVATAR_CHARACTER || process.env.AVATAR_MODEL || process.env.VITE_LIVE2D_MODEL_ID;
        const envOutfit = process.env.AVATAR_OUTFIT;
        if (envRenderer) {
            avatarConfig = avatarConfig || {};
            avatarConfig.renderer = envRenderer;
        }
        if (envCharacter) {
            avatarConfig = avatarConfig || {};
            avatarConfig.character = envCharacter;
        }
        if (envOutfit) {
            avatarConfig = avatarConfig || {};
            avatarConfig.outfit = envOutfit;
        }
        const { RuntimeOrchestrator } = await import('./orchestration/RuntimeOrchestrator.js');
        const orchestrator = new RuntimeOrchestrator({
            rawRuntimeConfig: {
                modelPath: process.env.MODEL_PATH,
                voiceProfile: process.env.VOICE_PROFILE,
                targetFps: process.env.TARGET_FPS ? Number(process.env.TARGET_FPS) : undefined,
                headless: process.env.HEADLESS === 'true',
                avatar: avatarConfig
            },
            rawEnvConfig: {
                nodeEnv: process.env.NODE_ENV,
                debugMode: process.env.DEBUG_MODE === 'true',
                useMockData: process.env.USE_MOCK_DATA === 'true'
            },
            rawSpeechConfig: {
                provider: process.env.SPEECH_PROVIDER,
                host: process.env.SPEECH_HOST,
                port: process.env.SPEECH_PORT ? Number(process.env.SPEECH_PORT) : undefined,
                voice: {
                    id: process.env.SPEECH_VOICE_ID,
                    speed: process.env.SPEECH_VOICE_SPEED ? Number(process.env.SPEECH_VOICE_SPEED) : undefined,
                    language: process.env.SPEECH_VOICE_LANGUAGE,
                    sampleRate: process.env.SPEECH_VOICE_SAMPLE_RATE ? Number(process.env.SPEECH_VOICE_SAMPLE_RATE) : undefined,
                }
            }
        });
        await orchestrator.start();
        // Expose a periodic telemetry console dashboard
        const interval = setInterval(() => {
            const status = orchestrator.getDashboardStatus();
            console.log('\n==================================================');
            console.log('            ARIA STATUS TELEMETRY DASHBOARD        ');
            console.log('==================================================');
            console.log(`  State:            ${status.state}`);
            console.log(`  Uptime:           ${status.uptimeSeconds} seconds`);
            console.log(`  Version:          ${status.version}`);
            console.log(`  CPU Usage (User): ${status.cpuUsage.user} μs`);
            console.log(`  CPU Usage (Sys):  ${status.cpuUsage.system} μs`);
            console.log(`  RSS RAM:          ${status.memoryUsage.rss}`);
            console.log(`  Heap RAM:         ${status.memoryUsage.heapUsed} / ${status.memoryUsage.heapTotal}`);
            console.log('--------------------------------------------------');
            console.log('  Subsystems Status:');
            status.subsystems.forEach((sub) => {
                console.log(`    ● ${sub.name.padEnd(25)}: [${sub.status.toUpperCase()}]`);
            });
            console.log('==================================================\n');
        }, 5000);
        // Register graceful shutdown
        const shutdown = async () => {
            console.log('\nInitiating graceful shutdown...');
            clearInterval(interval);
            await orchestrator.shutdown();
            process.exit(0);
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    }
    catch (err) {
        console.error('Failed to start Aria Runtime:');
        // Unwrap RuntimeInitError cause if it's a ConfigValidationError
        const configError = err.cause?.name === 'ConfigValidationError' ? err.cause : err;
        if (configError.name === 'ConfigValidationError') {
            console.error(configError.message);
            configError.issues?.forEach((issue) => {
                console.error(`- [${issue.severity.toUpperCase()}] ${issue.path}: ${issue.message}`);
            });
        }
        else {
            console.error(err);
        }
        process.exit(1);
    }
}
bootstrap();
