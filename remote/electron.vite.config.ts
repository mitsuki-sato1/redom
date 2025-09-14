import { defineConfig } from 'electron-vite'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins:[

    ],
    build:{
      outDir:'out/main',
      rollupOptions:{
        external:['css-tree']
      },
      lib:{
        entry: resolve(__dirname,'src/main/index.ts'),
      }
    },
    resolve:{
      alias:{
        'model':resolve(__dirname,"../model")
      }
    }
  },
  preload: {
    build:{
      outDir:'out/preload',
      rollupOptions:{
        external:['css-tree']
      },
      lib:{
        entry: resolve(__dirname,'src/preload/index.ts'),
      }
    },
    resolve:{
      alias:{
        'model':resolve(__dirname,"../model")
      }
    }
  }
})
