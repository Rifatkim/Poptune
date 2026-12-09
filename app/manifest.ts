import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Poptune',
    short_name: 'Poptune',
    description: 'Turn it up. Make it pop.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFF4E2',
    theme_color: '#FFF4E2',
    orientation: 'portrait',
    icons: [
      {
        src: '/cover-placeholder.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
