import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),

        VitePWA({
            registerType: 'autoUpdate',
            manifest: {
                name: 'Lumos Inventory',
                short_name: 'Lumos',
                description: 'Inventory Management System',

                theme_color: '#3b82f6',
                background_color: '#ffffff',

                display: 'standalone',
                start_url: '/',

                icons: [
                    {
                        src: '/favicon.svg',
                        sizes: 'any',
                        type: 'image/svg+xml',
                        purpose: 'any',
                    },
                ],
            },
        }),
    ],
});
