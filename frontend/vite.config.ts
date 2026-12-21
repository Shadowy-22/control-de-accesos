import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Vista previa del link de la demo al compartirlo (LinkedIn, WhatsApp). Va en el HTML porque esos sitios no ejecutan
// JavaScript, y la imagen necesita la dirección completa.
const DEMO_URL = 'https://control-de-accesos-demo.vercel.app'
const vistaPreviaDemo: Plugin = {
  name: 'vista-previa-demo',
  transformIndexHtml: () =>
    Object.entries({
      'og:type': 'website',
      'og:url': DEMO_URL,
      'og:title': 'Control de Accesos: demo',
      'og:description':
        'Sistema de control de accesos para barrios privados. Entrá con un clic como empresa, administrador, operador o guardia.',
      'og:image': `${DEMO_URL}/vista-previa.png`,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:locale': 'es_AR',
    }).map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })),
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Configuración del servidor de desarrollo, desde frontend/.env o las variables del sistema (ver .env.example).
  // Sin el prefijo VITE_ a propósito: las usa solo Vite y nunca llegan al código que descarga el navegador.
  const env = loadEnv(mode, process.cwd(), '')
  // El frontend llama a /api en su misma dirección (shared/lib/httpClient.ts) y Vite lo reenvía al backend.
  // En Docker hace lo mismo nginx (nginx/default.conf.template).
  // Sin changeOrigin: el backend recibe el Host del navegador (localhost:5173) y trata el pedido como del mismo
  // sitio. Con changeOrigin pasaría a localhost:8080 y el backend lo rechazaría por CORS si FRONTEND_PORT cambia.
  const backend = { target: env.BACKEND_URL || 'http://localhost:8080' }
  const puerto = Number(env.FRONTEND_PORT || 5173)

  return {
    plugins: [react(), env.VITE_DEMO === 'true' && vistaPreviaDemo],
    server: { port: puerto, proxy: { '/api': backend } },
    preview: { port: puerto, proxy: { '/api': backend } },
    build: {
      rolldownOptions: {
        output: {
          // Librerías en archivos aparte del código de la app: el navegador las guarda en caché y no las vuelve
          // a descargar cada vez que cambia una pantalla
          codeSplitting: {
            groups: [
              { name: 'antd', test: /node_modules[\\/](antd|@ant-design|@rc-component|rc-[^\\/]+)[\\/]/ },
              { name: 'vendor', test: /node_modules[\\/]/ },
            ],
          },
        },
      },
      // El aviso por defecto es 500 kB. Ant Design ocupa ~1,1 MB minificado (~340 kB comprimido) aunque se importen
      // solo los componentes usados, así que su archivo siempre lo supera. El código de la app queda muy por debajo.
      chunkSizeWarningLimit: 1200,
    },
  }
})
