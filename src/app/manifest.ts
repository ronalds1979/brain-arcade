import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BrainArcade — Live Multiplayer Trivia & Quizzes',
    short_name: 'BrainArcade',
    description:
      'Free real-time multiplayer educational quiz, trivia, and puzzle arena. Join with a 6-digit PIN from any device.',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#090b14',
    theme_color: '#7c3aed',
    categories: ['education', 'games', 'entertainment'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
