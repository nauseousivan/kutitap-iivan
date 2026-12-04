import { ogCard, ogSize } from '@/lib/og/card';
export const size = ogSize; export const contentType = 'image/png'; export const alt = 'Kutitap Collective: a home for creators who want to shine';
export default function Image() { return ogCard({ title: 'A home for creators who want to shine.', subtitle: 'Live streamers, creators, events and care beyond the screen. Manila and London.' }); }
