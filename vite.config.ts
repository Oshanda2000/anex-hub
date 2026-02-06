import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    base: '/anex-hub/', // Change this to your repo name
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
})
