import { ogCard, ogSize } from '@/lib/og/card';
export const size = ogSize; export const contentType = 'image/png'; export const alt = 'Lakas ng Lima: a Mobile Legends tournament by House of GTK';
export default function Image() { return ogCard({ title: 'Lakas ng Lima', subtitle: 'Mobile Legends: Bang Bang for teams of five. Champions take PHP 3,000.', photo: 'lnl', tag: 'MLBB tournament' }); }
