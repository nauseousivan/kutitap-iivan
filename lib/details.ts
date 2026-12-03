export type Block =
  | { type: 'cards'; title: string; intro?: string; cols?: number; items: { title: string; text: string }[] }
  | { type: 'steps'; title: string; intro?: string; items: { title: string; text: string }[] }
  | { type: 'gallery'; title: string; intro?: string; images: string[] }
  | { type: 'people'; title: string; intro?: string; items: { name: string; role: string }[]; images?: string[] }
  | { type: 'prizes'; title: string; intro?: string; items: { place: string; amount: string; note: string }[]; note?: string }
  | { type: 'placeholder'; title: string; items: string[] };

export type Detail = {
  status: 'live' | 'coming-soon';
  hero: string;
  stats?: { label: string; value: string }[];
  blocks: Block[];
  actions?: { label: string; href: string }[];
};

export const details: Record<string, Detail> = {
  'mother-tony': {
    status: 'live', hero: '/img/st/cap-2.jpg',
    stats: [{ label: 'Founded', value: '2024' }, { label: 'Shop', value: 'Shopee' }, { label: 'Next', value: 'Lazada · FB' }],
    actions: [{ label: 'Shop on Shopee', href: 'https://shopee.ph/mothertony' }, { label: 'Facebook', href: 'https://www.facebook.com/mothertony' }, { label: 'Instagram', href: 'https://www.instagram.com/mothertony' }],
    blocks: [
      { type: 'gallery', title: 'Products', intro: 'Practical everyday essentials and fun, quirky finds, chosen to make daily life easier and bring a smile.', images: ['/img/cap-42.jpg', '/img/cap-33.jpg', '/img/cap-34.jpg', '/img/cap-313.jpg', '/img/cap-43.jpg', '/img/cap-66.jpg'] },
      { type: 'cards', title: 'What we sell', cols: 5, items: [
        { title: "Men's caps", text: 'Everyday caps with personality.' }, { title: 'Sunglasses', text: 'Shades for sun and selfies.' },
        { title: 'Bags', text: 'Carry-alls for work and weekends.' }, { title: 'Shoes', text: 'Comfortable pairs for every day.' }, { title: 'Other items', text: 'Quirky finds for home and you.' } ] },
      { type: 'cards', title: 'Where to shop', cols: 3, items: [
        { title: 'Shopee', text: 'Open now at shopee.ph/mothertony.' }, { title: 'Lazada', text: 'Coming soon.' }, { title: 'Facebook Marketplace', text: 'Coming soon.' } ] },
    ],
  },
  gtk: {
    status: 'live', hero: '/img/st/game.jpg',
    stats: [{ label: 'Type', value: 'Non-profit' }, { label: 'Live on', value: 'Kumu' }, { label: 'Runs', value: 'Lakas ng Lima' }],
    actions: [{ label: 'Watch on Kumu', href: 'https://kumu.live/gtk.' }, { label: 'Facebook', href: 'https://www.facebook.com/houseofGTK' }, { label: 'Instagram', href: 'https://www.instagram.com/houseofGTK' }],
    blocks: [
      { type: 'cards', title: 'What we do', cols: 3, items: [
        { title: 'Program content', text: 'Consulting to make your shows more engaging, whether gaming, creative or just being yourself.' },
        { title: 'Seamless streams', text: 'Planning and organising streams so they run with a smooth flow.' },
        { title: 'Personal development', text: 'Confidence-building and mastering the art of audience engagement.' } ] },
      { type: 'steps', title: 'Lakas ng Lima: how to join', intro: 'Our Mobile Legends: Bang Bang tournament for teams of five.', items: [
        { title: 'Form a team', text: 'Five players and a team name.' },
        { title: 'Follow', text: 'Gian Paolo (gianpaolo_) and House of GTK (gtk.) on Kumu, and HouseofGTK on Instagram and Facebook.' },
        { title: 'Register', text: 'Each of the five players signs up on the form using the team name.' },
        { title: 'Share', text: 'Like and share our posts on all platforms.' } ] },
      { type: 'cards', title: 'Mechanics', cols: 2, items: [
        { title: 'Kumu level', text: 'Every player needs a Kumu account at Mango Level 3, except players invited by the organisers or with special circumstances (message HouseofGTK on Messenger).' },
        { title: 'Fair play', text: 'No in-game chat and no trash-talk by audio or chat, or the team is disqualified.' },
        { title: 'Lobby', text: 'Do not invite anyone into the lobby without the organiser’s permission.' },
        { title: 'Disputes', text: 'Raised to TonyOrthie, who consults a three-person committee. The decision is final.' } ] },
      { type: 'prizes', title: 'Prizes', intro: 'Paid two days after the tournament, to the team leader’s account.', items: [
        { place: 'Champion', amount: '₱3,000', note: '₱600 per player' }, { place: '2nd place', amount: '₱1,500', note: '₱300 per player' },
        { place: '3rd place', amount: '₱375', note: 'per team' }, { place: '4th place', amount: '₱350', note: 'per team' } ] },
      { type: 'placeholder', title: 'Hall of Fame', items: ['Champion team', 'Runner-up', 'Third place'] },
    ],
  },
  palooza: {
    status: 'live', hero: '/img/st/group.jpg',
    stats: [{ label: 'Editions', value: '2023 · 2025' }, { label: 'Last', value: '8–10 Feb 2025' }, { label: 'Entry', value: 'By invitation' }],
    actions: [{ label: 'Register for the open stage', href: '/join?as=hello' }, { label: 'Volunteer', href: '/join?as=hello' }],
    blocks: [
      { type: 'steps', title: 'Agenda 2025', intro: 'Don Miguel Bonsai Farm and Private Resort, Bamban, Tarlac. Dress code: come as you are.', items: [
        { title: 'Sat 8 Feb', text: 'Palooza Pool Party (3–5 PM, live DJ), then Lounge & Legends: Mobile Legends battles and an open stage.' },
        { title: 'Sun 9 Feb', text: 'Dive In & Chill pool party until 2 PM, then the 2025 Soirée, Coachella theme: singing, dance, spoken poetry and drag.' },
        { title: 'Mon 10 Feb', text: 'Cheers to New Beginnings: farewell brunch.' } ] },
      { type: 'gallery', title: '2023 highlights', intro: 'Stellar performances, community connections, engaging activities and unforgettable moments.', images: ['/img/hl-22.jpg', '/img/hl-group4.jpg', '/img/hl-22-t1.jpg', '/img/hl-group4-t2.jpg', '/img/hl-22-t2.jpg', '/img/hl-group4-t0.jpg'] },
      { type: 'cards', title: 'Open Stage', cols: 1, items: [{ title: 'Your moment on the mic', text: 'A platform to perform and showcase your talents to an audience: singing, dancing, poetry or stand-up. Detailed information to follow.' }] },
      { type: 'people', title: 'Meet the team', intro: 'The people behind Weekend Palooza 2025.', images: ['/img/team-0.jpg', '/img/team-1.jpg', '/img/team-2.jpg', '/img/team-3.jpg'], items: [
        { name: 'Ian', role: 'Event Director' }, { name: 'Marco', role: 'Arts and Performance Director' }, { name: 'Pao', role: 'Public Relations' },
        { name: 'Zoren', role: 'Head of Culinary and Beverages' }, { name: 'Jayr Montehermoso', role: 'Public Relations' },
        { name: 'Jerome “Raven” Elento', role: 'Social Media Manager' }, { name: 'Grover Kim Quinto', role: 'Financial Controller and Auditor' } ] },
      { type: 'cards', title: 'Volunteer with us', cols: 3, items: [
        { title: 'Admin support', text: 'Paperwork, scheduling and event coordination.' }, { title: 'Social media', text: 'Create and share content across our platforms.' },
        { title: 'Entertainment support', text: 'Backstage performer coordination and stage schedules.' }, { title: 'Tech & Wi-Fi', text: 'Set up and manage the event’s Wi-Fi and troubleshoot issues.' },
        { title: 'Logistics', text: 'Manage supplies, coordinate deliveries and keep things running.' }, { title: 'Something else?', text: 'Tell us how you would like to help.' } ] },
      { type: 'people', title: 'Sponsors', intro: 'The people who made the weekend happen.', images: ['/img/sp-1.jpg', '/img/sp-2.jpg'], items: [{ name: 'Juan Sikat', role: 'Sponsor' }, { name: 'Rappi', role: 'Sponsor' }] },
    ],
  },
  izar: {
    status: 'coming-soon', hero: '/img/st/night.jpg',
    actions: [{ label: 'Current internship page', href: 'https://izarconnect.com/jointinternship/' }],
    blocks: [
      { type: 'cards', title: 'What we know so far', cols: 3, items: [
        { title: 'Real projects', text: 'Interns work on real projects for Kutitap and its partners, from web systems to social media campaigns.' },
        { title: 'Guided', text: 'Each intern works with a supervisor and presents their work for feedback.' },
        { title: 'Run with Izar Connect', text: 'The programme is run together with Izar Connect.' } ] },
      { type: 'placeholder', title: 'Coming soon on this page', items: ['Who can apply', 'Internship tracks', 'Schedule and duration', 'How to apply', 'Past intern projects'] },
    ],
  },
  'homing-heroes': {
    status: 'coming-soon', hero: '/img/st/face-3.jpg',
    blocks: [
      { type: 'placeholder', title: 'Coming soon on this page', items: ['What the mission is', 'Who it helps', 'How it works', 'How to get involved', 'Stories and photos'] },
    ],
  },
  'elite-media': {
    status: 'coming-soon', hero: '/img/st/portrait.jpg',
    blocks: [
      { type: 'placeholder', title: 'Coming soon on this page', items: ['Who the mentors are', 'What you will learn', 'Media and press training', 'How to join', 'Upcoming sessions'] },
    ],
  },
};
