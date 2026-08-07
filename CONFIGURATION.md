# Configuration Guide

Aria requires specific environment variables to function correctly. These should be placed in a `.env` file at the root of the project. The host application (`aria-runtime`) will load them via `dotenv` and validate them at startup using `@aria/config`.

## Environment Variables

### LLM Providers
- `GEMINI_API_KEY`: API key for Google Gemini
- `GROQ_API_KEY`: API key for Groq
- `GLM_API_KEY`: API key for Zhipu AI / GLM
- `OPENROUTER_API_KEY`: API key for OpenRouter
- `OPENCODEZEN_API_KEY`: API key for OpenCodeZen
- `OLLAMA_HOST`: Host URL for local Ollama instance (default: `http://localhost:11434`)

### Speech Providers
- `PROVIDER`: The TTS provider to use (e.g., `kokoro` or `elevenlabs`)
- `KOKORO_MODEL_PATH`: Path to the local Kokoro TTS model
- `KOKORO_VOICE`: The voice ID to use for Kokoro
- `ELEVENLABS_API_KEY`: API key for ElevenLabs TTS

### Streaming Platforms
- `YOUTUBE_API_KEY`: YouTube Data API Key
- `YOUTUBE_OAUTH`: OAuth token for YouTube chat interactions
- `TWITCH_CLIENT_ID`: Twitch Application Client ID
- `TWITCH_CLIENT_SECRET`: Twitch Application Client Secret
- `TWITCH_TOKEN`: OAuth token for Twitch chat
- `OBS_HOST`: WebSockets host for OBS (default: `ws://localhost:4455`)
- `OBS_PORT`: WebSockets port for OBS (default: `4455`)
- `OBS_PASSWORD`: WebSockets password for OBS Studio

### Runtime Core
- `MODEL_PATH`: **(Required)** Absolute or relative path to the Live2D model directory
- `VOICE_PROFILE`: **(Required)** The identifier of the voice profile to load
- `TARGET_FPS`: Target FPS for the animation runtime (default: `60`)
- `HEADLESS`: Boolean to run without a visual window (default: `false`)

### Environment
- `NODE_ENV`: Standard Node.js environment (`development`, `production`, `test`)
- `DEBUG_MODE`: Boolean to enable verbose logging
- `USE_MOCK_DATA`: Boolean to run with mocked connections instead of live platforms

## Validation
When you start the application via `pnpm start`, `@aria/config` will strictly validate all provided variables. If required variables are missing, the runtime will fail to boot and print descriptive errors.
