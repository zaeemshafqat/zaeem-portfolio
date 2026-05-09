import { defineConfig } from 'vite'
import { resolve } from 'path'
import fs from 'fs'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        dashboard: resolve(__dirname, 'dashboard.html'),
        about: resolve(__dirname, 'about.html'),
        skills: resolve(__dirname, 'skills.html'),
        projects: resolve(__dirname, 'projects.html'),
        achievements: resolve(__dirname, 'achievements.html'),
        contact: resolve(__dirname, 'contact.html'),
      },
    },
  },
  plugins: [
    {
      name: 'html-ext-fallback',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && !req.url.includes('.') && !req.url.startsWith('/@') && !req.url.startsWith('/node_modules')) {
            const url = req.url.split('?')[0].split('#')[0]
            const filePath = resolve(__dirname, `${url.slice(1)}.html`)
            if (fs.existsSync(filePath)) {
              req.url = `${url}.html`
            }
          }
          next()
        })
      },
    },
  ],
})
