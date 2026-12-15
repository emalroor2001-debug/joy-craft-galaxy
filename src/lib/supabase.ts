import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ynuedfunvzequocarlac.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_e2yki8Fg-GPU94hnvF-p1g_uN6hGKba';

export const PORTFOLIO_TABLE = 'portfolio_items';
export const PORTFOLIO_BUCKET = 'portfolio';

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

export interface PortfolioItemPayload {
  planet: string;
  category: string | null;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
}

export const ADMIN_PLANET_OPTIONS = [
  { id: 'coloring', label: 'كوكب الألوان' },
  { id: 'stories', label: 'كوكب الحكايات' },
  { id: 'cinema', label: 'كوكب السينما' },
  { id: 'business', label: 'كوكب الأعمال' },
  { id: 'events', label: 'كوكب المناسبات' },
] as const;

export const CATEGORY_PRESETS = [
  'فيديوهات إعلانات',
  'أنشطة مدرسية',
  'السيرة الذاتية (ATS CV)',
  'المواقع الإلكترونية التفاعلية',
] as const;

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

export function sanitizeSafeUrl(rawUrl?: string | null): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function normalizeOptionalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return null;
  }

  const candidate =
    lower.startsWith('http://') || lower.startsWith('https://')
      ? trimmed
      : `https://${trimmed.replace(/^\/+/, '')}`;

  return sanitizeSafeUrl(candidate) ?? null;
}

export function formatSupabaseError(err: unknown, fallback: string): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const message = typeof record.message === 'string' ? record.message : '';
    const details = typeof record.details === 'string' ? record.details : '';
    const hint = typeof record.hint === 'string' ? record.hint : '';
    const parts = [message, details, hint].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(' — ');
    }
  }
  return fallback;
}

export async function fetchPortfolioItems(): Promise<SupabasePortfolioItem[]> {
  const { data, error } = await supabase
    .from(PORTFOLIO_TABLE)
    .select('id, planet, category, title, description, image_url, link_url')
    .order('id', { ascending: false });

  if (error) {
    throw error;
  }
  return (data ?? []) as SupabasePortfolioItem[];
}

export async function createPortfolioItem(
  payload: PortfolioItemPayload
): Promise<SupabasePortfolioItem> {
  const { data, error } = await supabase
    .from(PORTFOLIO_TABLE)
    .insert([payload])
    .select('id, planet, category, title, description, image_url, link_url')
    .single();

  if (error) {
    throw error;
  }
  return data as SupabasePortfolioItem;
}

export async function updatePortfolioItem(
  id: string | number,
  payload: PortfolioItemPayload
): Promise<SupabasePortfolioItem> {
  const { data, error } = await supabase
    .from(PORTFOLIO_TABLE)
    .update(payload)
    .eq('id', id)
    .select('id, planet, category, title, description, image_url, link_url')
    .single();

  if (error) {
    throw error;
  }
  return data as SupabasePortfolioItem;
}

export async function deletePortfolioItem(id: string | number): Promise<void> {
  const { error } = await supabase.from(PORTFOLIO_TABLE).delete().eq('id', id);
  if (error) {
    throw error;
  }
}

const ALLOWED_IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);

export async function uploadPortfolioImage(file: File): Promise<string> {
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'png';
  const isImageMime = file.type.startsWith('image/');
  const isAllowedFallbackExt = !file.type && ALLOWED_IMAGE_EXT.has(rawExt);

  if (!isImageMime && !isAllowedFallbackExt) {
    throw new Error('يرجى اختيار ملف صورة صالح فقط (JPG, PNG, WEBP).');
  }
  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('حجم الصورة يتجاوز الحد المسموح (8 ميجابايت).');
  }

  const safeExt = ALLOWED_IMAGE_EXT.has(rawExt) ? rawExt : 'png';
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('تعذر الحصول على رابط الصورة العام.');
  }
  return data.publicUrl;
}
