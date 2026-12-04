import { ogCard, ogSize } from '@/lib/og/card';
export const size = ogSize; export const contentType = 'image/png'; export const alt = 'Join Kutitap Collective';
export default function Image() { return ogCard({ title: 'Let’s make something shine.', subtitle: 'Streamers, brands, parents and press: tell us who you are.', photo: 'join' }); }
