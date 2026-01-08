import type { TeamMember } from '@/types';

export const teamMembers: TeamMember[] = [
  {
    id: 'derek-white',
    name: 'Derek White',
    title: 'Chief Pilot & Certified Flight Instructor',
    photo: '/images/seed/team/derek-white.jpg',
    bio: 'With over three decades of aviation experience and a distinguished 20-year career in the U.S. Air Force, Derek brings unparalleled expertise and professionalism to every flight. His passion for ballooning began in 1995, and he has since dedicated himself to sharing the magic of flight with others. Derek\'s calm demeanor and extensive knowledge ensure every passenger feels safe and inspired during their journey through Utah\'s skies.',
    credentials: [
      'FAA Commercial Balloon Pilot',
      'Certified Flight Instructor',
      'Class 2 Medical Certificate',
      '20-Year Air Force Veteran',
      'Former Director of Logistics (F-35 Program)',
    ],
    highlights: [
      { label: 'Flight Hours', value: '350+' },
      { label: 'Years in Aviation', value: '30+' },
      { label: 'Passengers Flown', value: '436+' },
      { label: 'Balloon Festivals', value: '61' },
      { label: 'States & Countries', value: '9 States, 2 Countries' },
      { label: 'Safety Record', value: 'Perfect' },
    ],
  },
  {
    id: 'stephen-harrison',
    name: 'Stephen Harrison',
    title: 'Commercial Pilot & Certified Flight Instructor',
    photo: '/images/seed/team/stephen-harrison.jpg',
    bio: 'Stephen\'s connection to ballooning is truly lifelong—he took his first flight at just three weeks old in Albuquerque, the ballooning capital of the world. Growing up surrounded by the sport, he developed an innate understanding of the art and science of balloon flight. His extensive festival experience across four states and international venues brings a unique perspective to every flight, combining technical excellence with a deep appreciation for the wonder of floating through the air.',
    credentials: [
      'FAA Commercial Balloon Pilot',
      'Certified Flight Instructor',
      'Lifelong Ballooning Experience',
      'Multi-State Festival Veteran',
      'International Flight Experience',
    ],
    highlights: [
      { label: 'Ballooning Since', value: 'Birth' },
      { label: 'Festival Experience', value: '4+ States' },
      { label: 'Based In', value: 'Utah' },
      { label: 'Safety Record', value: 'Perfect' },
    ],
  },
  {
    id: 'michelle-white',
    name: 'Michelle White',
    title: 'Marketing Manager - Radio-Controlled Operations',
    photo: '/images/seed/team/michelle-white.jpg',
    bio: 'Michelle leads our cutting-edge RC (Radio-Controlled) division. A certified RC pilot, Michelle flies 30-foot tall remote-controlled hot air balloons that carry up to four massive banners (5\' x 15\' each). With a talent for both flight and strategy, she has delivered high-impact campaigns for companies like Thanksgiving Point and Curiosity Farms. Michelle has successfully showcased these towering RC balloons at major balloon festivals across the region and continues to push the limits of visibility and engagement. We\'re thrilled to have Michelle leading NBT\'s RC innovation.',
    credentials: [
      'Certified RC Balloon Pilot',
      'Marketing Strategy Expert',
      'Festival Event Coordinator',
    ],
    highlights: [
      { label: 'RC Balloon Height', value: '30 ft' },
      { label: 'Banner Capacity', value: '4 Banners' },
      { label: 'Banner Size', value: '5\' x 15\'' },
      { label: 'Notable Clients', value: 'Thanksgiving Point, Curiosity Farms' },
    ],
  },
];
