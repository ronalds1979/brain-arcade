export interface ArcadeAvatar {
  id: string;
  emoji: string;
  label: string;
  gradient: string;
}

export const ARCADE_AVATARS: ArcadeAvatar[] = [
  { id: 'cyber-fox', emoji: '🦊', label: 'Cyber Fox', gradient: 'from-orange-500 to-rose-600' },
  { id: 'neon-bot', emoji: '🤖', label: 'Neon Bot', gradient: 'from-cyan-500 to-blue-600' },
  { id: 'astro-cat', emoji: '🐱', label: 'Astro Cat', gradient: 'from-violet-500 to-fuchsia-600' },
  { id: 'pixel-dragon', emoji: '🐉', label: 'Pixel Dragon', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'turbo-owl', emoji: '🦉', label: 'Turbo Owl', gradient: 'from-amber-500 to-orange-600' },
  { id: 'quantum-frog', emoji: '🐸', label: 'Quantum Frog', gradient: 'from-lime-500 to-emerald-600' },
  { id: 'star-octopus', emoji: '🐙', label: 'Star Octopus', gradient: 'from-pink-500 to-purple-600' },
  { id: 'laser-unicorn', emoji: '🦄', label: 'Laser Unicorn', gradient: 'from-fuchsia-500 to-cyan-500' },
  { id: 'blitz-panda', emoji: '🐼', label: 'Blitz Panda', gradient: 'from-slate-500 to-indigo-600' },
  { id: 'hyper-tiger', emoji: '🐯', label: 'Hyper Tiger', gradient: 'from-amber-400 to-red-500' },
  { id: 'cosmic-alien', emoji: '👾', label: 'Cosmic Invader', gradient: 'from-violet-600 to-indigo-700' },
  { id: 'rocket-dino', emoji: '🦖', label: 'Rocket Dino', gradient: 'from-green-500 to-cyan-600' },
  { id: 'volt-penguin', emoji: '🐧', label: 'Volt Penguin', gradient: 'from-sky-500 to-blue-700' },
  { id: 'nova-bee', emoji: '🐝', label: 'Nova Bee', gradient: 'from-yellow-400 to-amber-600' },
  { id: 'glitch-ghost', emoji: '👻', label: 'Glitch Ghost', gradient: 'from-indigo-400 to-cyan-500' },
  { id: 'comet-shark', emoji: '🦈', label: 'Comet Shark', gradient: 'from-blue-500 to-teal-500' },
];

export function getRandomAvatar(): ArcadeAvatar {
  const idx = Math.floor(Math.random() * ARCADE_AVATARS.length);
  return ARCADE_AVATARS[idx];
}

export function getAvatarById(avatarId: string): ArcadeAvatar {
  return (
    ARCADE_AVATARS.find((a) => a.id === avatarId) ??
    ARCADE_AVATARS.find((a) => a.emoji === avatarId) ??
    ARCADE_AVATARS[0]
  );
}
