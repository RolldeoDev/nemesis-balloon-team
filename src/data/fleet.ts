import type { Balloon } from '@/types';

export const fleet: Balloon[] = [
  {
    id: 'nemesis',
    name: 'Nemesis',
    nickname: 'The OG',
    description: 'The original balloon that started it all. Nemesis is the patron saint of our team, continuing to inspire wonder at select rallies while serving as a walk-through for photos, educational demonstrations, and pilot training. This classic Firefly represents the heart and soul of our ballooning heritage.',
    photo: '/images/seed/balloons/nemesis.jpg',
    specs: {
      manufacturer: 'Firefly',
      model: 'Firefly 77',
      year: 1980,
      volume: '77,000 Cu ft',
      registration: 'N-1511D',
      capacity: 2,
    },
    features: [
      'Historic training balloon',
      'Night glow demonstrations',
      'Educational walk-throughs',
      'Festival appearances',
      'Photo opportunities',
    ],
  },
  {
    id: 'alchemy',
    name: 'Alchemy',
    nickname: 'Earth, Air & Fire',
    description: 'Hand-crafted at the legendary Kubicek Castle in Brno, Czech Republic, Alchemy represents the pinnacle of modern balloon design. Its striking envelope features bold greens, gentle blues, and signature flame colors—symbolizing the three elements essential for balloon flight: Earth, Air, and Fire. This is the balloon that will carry you on your unforgettable journey.',
    photo: '/images/seed/balloons/alchemy.jpg',
    specs: {
      manufacturer: 'Kubicek',
      model: 'BB26ED',
      year: 2021,
      volume: '90,000 Cu ft',
      registration: 'N-708DM',
      capacity: 3,
    },
    features: [
      'Primary passenger balloon',
      'Czech craftsmanship',
      'Modern safety features',
      'Stunning color design',
      'Optimal lift capacity',
    ],
  },
];
