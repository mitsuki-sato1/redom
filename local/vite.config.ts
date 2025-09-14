import { defineConfig } from 'vite';
import path from 'path';
import { nodePolyfills } from 'vite-plugin-node-polyfill';

export default defineConfig((env)=>({
    base: env.mode==='production'?'/redom':'',
    optimizeDeps:{
    },
    build:{
        outDir:'dist/html',
        rollupOptions:{
            input: [path.resolve(__dirname, 'index.html')],
        },
    },
    resolve:{
        alias:{
            'main': path.resolve(__dirname, './src/main'),
            'model': path.resolve(__dirname, '../model')
        }
    },
    server:{
        port:3000,
        host:'0.0.0.0',
        proxy:{
            '/re':'http://localhost:8080',
            '/ws':{
                target:'http://localhost:8080',
                ws:true,
                changeOrigin:true
            }
        }
    },
    plugins: [
        nodePolyfills(),
    ]
}));