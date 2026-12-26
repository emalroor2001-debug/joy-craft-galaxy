import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ynuedfunvzequocarlac.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_e2yki8Fg-GPU94hnvF-p1g_uN6hGKba';

export const PORTFOLIO_TABLE = 'portfolio_items';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface SupabasePortfolioItem {
  id: string | number;
  planet: string;
  category?: string | null;
  title: string;
  description?: string | null;
  image_url?: string | null;
  link_url?: string | null;
}

export function normalizePlanetId(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'coloring' || normalized.includes('الألوان') || normalized.includes('الوان')) {
    return 'coloring';
  }
  if (normalized === 'stories' || normalized.includes('الحكايات') || normalized.includes('حكايات')) {
    return 'stories';
  }
  if (normalized === 'cinema' || normalized.includes('السينما') || normalized.includes('سينما')) {
    return 'cinema';
  }
  if (normalized === 'business' || normalized.includes('الأعمال') || normalized.includes('اعمال')) {
    return 'business';
  }
  if (normalized === 'events' || normalized.includes('المناسبات') || normalized.includes('مناسبات')) {
    return 'events';
  }
  return normalized;
}

const MAX_URL_LENGTH = 2048;
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/;

/** Accept only same-origin absolute paths or credential-free HTTPS URLs. */
export function sanitizeSafeUrl(rawUrl?: string | null): string | undefined {
  if (!rawUrl || rawUrl.length > MAX_URL_LENGTH || CONTROL_CHARACTERS.test(rawUrl)) {
    return undefined;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('\\')) return undefined;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return undefined;
    try {
      const parsed = new URL(trimmed, 'https://joy-craft-galaxy.pages.dev');
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return undefined;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname ||
      parsed.username.length > 0 ||
      parsed.password.length > 0
    ) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export async function fetchPortfolioItems(): Promise<SupabasePortfolioItem[]> {
  const { data, error } = await supabase
    .from(PORTFOLIO_TABLE)
    .select('id, planet, category, title, description, image_url, link_url')
    .order('id', { ascending: false })
    .limit(100);

  if (error) {
    throw error;
  }
  return (data ?? []) as SupabasePortfolioItem[];
}
