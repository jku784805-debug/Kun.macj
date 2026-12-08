import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    // react-grid-layout et react-draggable lisent process.env.NODE_ENV.
    // Vite ne le remplace pas tout seul, contrairement à webpack.
    'process.env.NODE_ENV': JSON.stringify(
      process.env.NODE_ENV === 'production' ? 'production' : 'development'
    ),
  },
  build: {
    rollupOptions: {
      output: {
        // Vite 8 s'appuie sur Rolldown, qui attend une fonction ici — la forme
        // objet acceptée par Rollup provoque "manualChunks is not a function".
        //
        // Les routes sont déjà découpées par React.lazy ; on isole en plus les
        // grosses bibliothèques, qui changent rarement et restent donc en
        // cache d'un déploiement à l'autre.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
          if (id.includes('@supabase')) return 'supabase'
          if (id.includes('@tanstack')) return 'query'
          if (id.includes('swiper')) return 'swiper'
          if (/react-grid-layout|react-draggable|react-resizable/.test(id)) return 'grid'
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
})
