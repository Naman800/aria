import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        {
            name: 'serve-live2d-assets',
            configureServer(server) {
                server.middlewares.use('/assets/live2d', (req, res, next) => {
                    // Resolve file relative to the shared assets/live2d folder
                    const relativeUrl = decodeURIComponent((req.url || '').split('?')[0]);
                    const filePath = path.resolve(__dirname, '../../assets/live2d', relativeUrl.replace(/^\//, ''));
                    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                        res.setHeader('Access-Control-Allow-Origin', '*');
                        // Set basic content types for Live2D files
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
                    }
                    else {
                        next();
                    }
                });
            }
        }
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        fs: {
            allow: [
                path.resolve(__dirname),
                path.resolve(__dirname, '../../assets'),
                path.resolve(__dirname, '../../packages'),
                path.resolve(__dirname, '../../node_modules')
            ]
        }
    }
});
