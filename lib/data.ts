export type Programme = {
  id: string; slug: string; name: string; kind: string; tagline: string; description: string;
  color: string; image_url: string; link_url: string | null; link_label: string | null; sort: number; visible: boolean;
};
export type EventItem = {
  id: string; title: string; date_label: string; location: string; description: string;
  status: 'upcoming' | 'past'; image_url: string; sort: number; visible: boolean; link_url?: string | null; link_label?: string | null;
};
export type Talent = {
  id: string; name: string; handle: string; platform: string; category: string; bio: string;
  image_url: string; live: boolean; sort: number; visible: boolean;
};
export type HomeContent = {
  hero_eyebrow: string; hero_title: string; hero_text: string;
  who_title: string; who_text: string; mission_text: string;
  next_title: string; next_text: string;
};
export type Message = {
  id: string; created_at: string; kind: 'streamer' | 'brand' | 'hello' | 'updates'; name: string; email: string;
  details: Record<string, string>; message: string; status: 'new' | 'read';
};

export const seedHome: HomeContent = {
  hero_eyebrow: 'Kutitap Collective',
  hero_title: 'A home for creators who want to shine.',
  hero_text: 'We train live streamers and creators, manage their careers, run events and look after them beyond the screen. One team in Manila and London.',
  who_title: 'Who we are',
  who_text: 'Kutitap Collective is registered in the Philippines and in England and Wales. For over a year we have helped creators level up their content, their confidence and their careers.',
  mission_text: 'Whatever name you know us by, our mission is the same: to be your guide and partner through the digital world and in leadership.',
  next_title: 'What’s next',
  next_text: 'New workshops, events and programmes are on the way. Leave your email or send us a message and you will hear first.',
};

export const services = [
  { id: 's1', title: 'Grow your content', text: 'Expert help with content creation, personal branding and live streaming, whether you game, perform or entertain.', image: '/img/livestreaming.jpg' },
  { id: 's2', title: 'Training', text: 'The tech side of streaming, audience engagement, media interviews and press events, so you are ready for every stage.', image: '/img/hl-22-t1.jpg' },
  { id: 's3', title: 'Talent management', text: 'We turn passion into a career: guidance, paid opportunities and someone in your corner at every step.', image: '/img/team-1.jpg' },
  { id: 's4', title: 'Events', text: 'Tournaments, meet-ups and getaways where creators learn, network and unwind together.', image: '/img/hl-group4-t0.jpg' },
  { id: 's5', title: 'Support beyond the screen', text: 'A safe, comfortable place to stay while you train or study.', image: '/img/hl-22-t3.jpg' },
];

export const seedProgrammes: Programme[] = [
  { id: 'p1', slug: 'mother-tony', name: "Mother Tony's Store", kind: 'Online shop', tagline: 'Mother knows best. Est. 2024.', description: "The fun-loving arm of Kutitap Collective Limited: an online shop for household and personal items, from caps and sunglasses to bags and shoes, with a sense of humour in everything it sells. Available on Shopee, with Lazada and Facebook Marketplace coming soon.", color: '#FF7A1A', image_url: '/img/st/cap.jpg', link_url: 'https://shopee.ph/mothertony', link_label: 'Shop on Shopee', sort: 1, visible: true },
  { id: 'p2', slug: 'gtk', name: 'Alliance de GTK', kind: 'Streaming consultancy', tagline: 'Empowering streams, amplifying dreams.', description: 'Also known as House of GTK: a boutique non-profit collective that uplifts streamers with program content consulting, smoothly organised streams and personal development. Home of the Lakas ng Lima Mobile Legends tournament.', color: '#36C2CF', image_url: '/img/livestreaming.jpg', link_url: 'https://kumu.live/gtk.', link_label: 'Watch on Kumu', sort: 2, visible: true },
  { id: 'p3', slug: 'izar', name: 'Izar Connect Institute', kind: 'Internships & training', tagline: 'Learn by doing.', description: 'Internships and hands-on training run with Izar Connect, where students work on real projects for Kutitap and its partners.', color: '#5B5BFF', image_url: '/img/st/crowd.jpg', link_url: 'https://izarconnect.com/jointinternship/', link_label: 'About the internship', sort: 3, visible: true },
  { id: 'p4', slug: 'palooza', name: 'Weekend Palooza', kind: 'Creator getaway', tagline: 'Gian Paolo and friends. See you on the farm.', description: 'An invitation-only weekend for streamers and friends: pool parties, Lounge & Legends with Mobile Legends and an open stage, and the Soirée. Held in 2023 and on 8–10 February 2025 at Don Miguel Bonsai Farm, Bamban, Tarlac.', color: '#FF5CA8', image_url: '/img/st/party.jpg', link_url: null, link_label: null, sort: 4, visible: true },
  { id: 'p5', slug: 'homing-heroes', name: 'Homing Heroes Mission', kind: 'Community', tagline: 'Support beyond the screen.', description: 'Part of the Kutitap family. More about this programme soon.', color: '#2BB673', image_url: '/img/st/friends.jpg', link_url: null, link_label: null, sort: 5, visible: true },
  { id: 'p6', slug: 'elite-media', name: 'Elite Media Mentors Guild', kind: 'Mentoring', tagline: 'Media-ready creators.', description: 'Part of the Kutitap family. More about this programme soon.', color: '#F5B301', image_url: '/img/st/guitar.jpg', link_url: null, link_label: null, sort: 6, visible: true },
];

export const seedEvents: EventItem[] = [
  { id: 'e1', title: 'Lakas ng Lima', date_label: 'Next season', location: 'Online · teams of five', description: 'Mobile Legends: Bang Bang tournament hosted with House of GTK. Champion team takes ₱3,000.', status: 'upcoming', image_url: '/img/mlbb.jpg', sort: 1, visible: true, link_url: '/lakas-ng-lima', link_label: 'See details and register' },
  { id: 'e2', title: 'The next Weekend Palooza', date_label: 'Coming soon', location: 'Philippines', description: 'The next getaway for streamers and friends. Dates and venue to be announced.', status: 'upcoming', image_url: '/img/party.jpg', sort: 2, visible: true },
  { id: 'e3', title: 'Weekend Palooza 2025', date_label: '8–10 Feb 2025', location: 'Don Miguel Bonsai Farm, Bamban, Tarlac', description: 'Pool parties, Lounge & Legends, the Coachella-themed Soirée and a farewell brunch.', status: 'past', image_url: '/img/hl-group4.jpg', sort: 3, visible: true },
  { id: 'e4', title: 'Weekend Palooza 2023', date_label: '2023', location: 'Philippines', description: 'The first Palooza: performances, community and unforgettable moments.', status: 'past', image_url: '/img/hl-22.jpg', sort: 4, visible: true },
];

export const seedTalent: Talent[] = [
  { id: 't1', name: 'Gian Paolo', handle: 'gianpaolo_', platform: 'Kumu', category: 'Entertainment', bio: 'Host of Weekend Palooza and a face of the Lakas ng Lima tournament.', image_url: '/img/streamer-live.jpg', live: true, sort: 1, visible: true },
  { id: 't2', name: 'House of GTK', handle: 'gtk.', platform: 'Kumu', category: 'Community', bio: 'Streaming tips, community shows and the home of Lakas ng Lima.', image_url: '/img/gtk-logo.png', live: false, sort: 2, visible: true },
  { id: 't3', name: 'Tony', handle: 'tony_', platform: 'Kumu', category: 'Gaming', bio: 'Streamer and Lakas ng Lima organiser.', image_url: '/img/mlbb.jpg', live: false, sort: 3, visible: true },
];

export const moments = ['/img/hl-22.jpg', '/img/hl-group4-t0.jpg', '/img/team-0.jpg', '/img/hl-22-t1.jpg', '/img/sp-1.jpg', '/img/hl-group4-t2.jpg', '/img/team-2.jpg', '/img/hl-22-t2.jpg', '/img/hl-group4.jpg', '/img/team-3.jpg'];
