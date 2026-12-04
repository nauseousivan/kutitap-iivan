import { supabase } from './db';
import { details, type Detail } from './details';

export const fallbackDetail = (hero: string): Detail => ({ status: 'coming-soon', hero, blocks: [{ type: 'placeholder', title: 'Coming soon on this page', items: ['What it is', 'Who it is for', 'How to join'] }] });

/** The inside of a programme page: the admin's saved version if there is one, otherwise the built-in content. */
export async function loadDetail(slug: string, hero: string): Promise<Detail> {
  const sb = supabase();
  if (sb) {
    try {
      const { data } = await sb.from('programme_pages').select('data').eq('slug', slug).maybeSingle();
      if (data?.data && Array.isArray((data.data as Detail).blocks)) return data.data as Detail;
    } catch { /* fall back */ }
  }
  return details[slug] ?? fallbackDetail(hero);
}
