import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ges-Saúde',
    short_name: 'Ges-Saúde',
    description: 'Consultoria e formação em saúde.',
    start_url: '/',
    display: 'browser',
    background_color: '#FFFFFF',
    theme_color: '#4654A3',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
