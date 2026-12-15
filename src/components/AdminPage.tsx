import {
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  ImageOff,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { spaceAudio } from '../audio/spaceAudio';
import {
  ADMIN_PLANET_OPTIONS,
  CATEGORY_PRESETS,
  createPortfolioItem,
  deletePortfolioItem,
  fetchPortfolioItems,
  formatSupabaseError,
  normalizeOptionalUrl,
  normalizePlanetId,
  sanitizeSafeUrl,
  updatePortfolioItem,
  uploadPortfolioImage,
  type PortfolioItemPayload,
  type SupabasePortfolioItem,
} from '../lib/supabase';
import { MascotImage } from './MascotImage';

const ADMIN_SESSION_KEY = 'joycraft_admin_auth_v1';
const ADMIN_PASSCODE = 'JoyCraft2026';

interface AdminPageProps {
  onBackToGalaxy: () => void;
  onItemsChanged: (items: SupabasePortfolioItem[]) => void;
}

function readStoredAuth(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function AdminPage({ onBackToGalaxy, onItemsChanged }: AdminPageProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readStoredAuth);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [items, setItems] = useState<SupabasePortfolioItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [filterPlanet, setFilterPlanet] = useState<string>('all');

  // Form State
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [planet, setPlanet] = useState<string>(ADMIN_PLANET_OPTIONS[0].label);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | number | null>(null);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [formError, setFormError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const data = await fetchPortfolioItems();
      setItems(data);
      onItemsChanged(data);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatSupabaseError(err, 'تعذر تحميل العناصر من قاعدة البيانات.'),
      });
    } finally {
      setLoadingItems(false);
    }
  }, [onItemsChanged]);

  useEffect(() => {
    if (isAuthenticated) {
      loadItems();
    }
  }, [isAuthenticated, loadItems]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    spaceAudio.playClickChime();
    if (passwordInput === ADMIN_PASSCODE) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
      } catch {
        // Ignore sessionStorage restrictions
      }
      setIsAuthenticated(true);
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.');
    }
  };

  const handleLogout = () => {
    spaceAudio.playClickChime();
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
    setIsAuthenticated(false);
  };

  const resetForm = () => {
    setEditingId(null);
    setPlanet(ADMIN_PLANET_OPTIONS[0].label);
    setCategory('');
    setTitle('');
    setDescription('');
    setImageUrl('');
    setLinkUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setFeedback(null);
    setFormError(null);
    setUploadingImage(true);
    try {
      const publicUrl = await uploadPortfolioImage(file);
      setImageUrl(publicUrl);
      spaceAudio.playStarUnlock();
      setFeedback({ type: 'success', text: 'تم رفع الصورة إلى مساحة التخزين بنجاح.' });
    } catch (err) {
      const msg = formatSupabaseError(
        err,
        'تعذر رفع الصورة. تأكد من صلاحيات الرفع في Storage bucket "portfolio".'
      );
      setFormError(msg);
      setFeedback({ type: 'error', text: msg });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFormError(null);

    if (!title.trim()) {
      const msg = 'يرجى إدخال عنوان العمل.';
      setFormError(msg);
      setFeedback({ type: 'error', text: msg });
      return;
    }

    const safeImg = normalizeOptionalUrl(imageUrl);
    const safeLink = normalizeOptionalUrl(linkUrl);

    const payload: PortfolioItemPayload = {
      planet,
      category: category.trim() || null,
      title: title.trim(),
      description: description.trim() || null,
      image_url: safeImg,
      link_url: safeLink,
    };

    setSavingForm(true);
    try {
      if (editingId !== null) {
        const updated = await updatePortfolioItem(editingId, payload);
        const nextItems = items.map((it) => (it.id === editingId ? updated : it));
        setItems(nextItems);
        onItemsChanged(nextItems);
        spaceAudio.playStarUnlock();
        setFeedback({ type: 'success', text: 'تم حفظ التعديلات وتحديث المجرة فوراً.' });
        resetForm();
      } else {
        const created = await createPortfolioItem(payload);
        const nextItems = [created, ...items];
        setItems(nextItems);
        onItemsChanged(nextItems);
        spaceAudio.playStarUnlock();
        setFeedback({ type: 'success', text: 'تمت إضافة العمل الجديد بنجاح وظهوره للجميع.' });
        resetForm();
      }
    } catch (err) {
      const exactMessage = formatSupabaseError(
        err,
        'تعذر حفظ البيانات في قاعدة البيانات.'
      );
      setFormError(exactMessage);
      setFeedback({ type: 'error', text: `تعذر الحفظ: ${exactMessage}` });
    } finally {
      setSavingForm(false);
    }
  };

  const handleEditClick = (item: SupabasePortfolioItem) => {
    spaceAudio.playClickChime();
    setEditingId(item.id);

    const normalized = normalizePlanetId(item.planet);
    const matchedOpt = ADMIN_PLANET_OPTIONS.find((opt) => opt.id === normalized);
    setPlanet(matchedOpt ? matchedOpt.label : item.planet);

    setCategory(item.category ?? '');
    setTitle(item.title ?? '');
    setDescription(item.description ?? '');
    setImageUrl(item.image_url ?? '');
    setLinkUrl(item.link_url ?? '');
    setFeedback(null);
    setFormError(null);
    setConfirmDeleteId(null);

    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteConfirm = async (id: string | number) => {
    setDeletingId(id);
    setFeedback(null);
    try {
      await deletePortfolioItem(id);
      const nextItems = items.filter((it) => it.id !== id);
      setItems(nextItems);
      onItemsChanged(nextItems);
      if (editingId === id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      spaceAudio.playClickChime();
      setFeedback({ type: 'success', text: 'تم حذف العنصر بنجاح.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatSupabaseError(err, 'تعذر حذف العنصر.'),
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = useMemo(() => {
    if (filterPlanet === 'all') return items;
    return items.filter((it) => normalizePlanetId(it.planet) === filterPlanet);
  }, [items, filterPlanet]);

  const previewImageSrc = sanitizeSafeUrl(imageUrl);

  return (
    <div
      ref={scrollContainerRef}
      dir="rtl"
      className="fixed inset-0 z-40 overflow-y-auto cosmic-scroll bg-[#0A0818] text-white"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 12%, rgba(139, 92, 246, 0.22) 0%, transparent 46%), radial-gradient(circle at 82% 84%, rgba(212, 175, 55, 0.14) 0%, transparent 48%)',
      }}
    >
      {!isAuthenticated ? (
        <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
          <div className="cosmic-clay-panel w-full max-w-md rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-20 h-20 mb-3">
                <MascotImage alt="رائدة الفضاء Joy Craft" className="w-full h-full object-contain" />
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
                <Lock className="w-3.5 h-3.5" />
                <span>منطقة الإدارة المحمية</span>
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white">
                لوحة إدارة Joy Craft
              </h1>
              <p className="text-xs text-slate-300 mt-1.5">
                أدخل كلمة مرور الإدارة لإضافة وتعديل أعمال الكواكب مباشرة للجميع
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="أدخل كلمة المرور..."
                    autoFocus
                    className="w-full min-h-[46px] pl-11 pr-4 py-2.5 rounded-xl bg-white/7 border border-violet-300/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="cosmic-cta-glow w-full min-h-[46px] px-5 py-2.5 rounded-xl font-display font-bold text-sm text-white cursor-pointer transition-transform hover:-translate-y-0.5"
              >
                دخول إلى لوحة الإدارة
              </button>

              <button
                type="button"
                onClick={onBackToGalaxy}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs sm:text-sm font-semibold text-slate-100 cursor-pointer transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة للمجرة</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 pb-16">
          {/* Header Bar */}
          <header className="cosmic-clay-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/20 border border-violet-300/30 flex items-center justify-center shrink-0">
                <Settings className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h1 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  لوحة إدارة أعمال Joy Craft
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  إدارة المعرض المباشر المرتبط بـ Supabase ({items.length} عمل مضاف)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  spaceAudio.playClickChime();
                  loadItems();
                }}
                disabled={loadingItems}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-slate-100 cursor-pointer transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingItems ? 'animate-spin' : ''}`} />
                <span>تحديث</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-semibold text-rose-200 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>

              <button
                type="button"
                onClick={onBackToGalaxy}
                className="cosmic-cta-glow inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl font-display font-bold text-xs text-white cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>العودة للمجرة</span>
              </button>
            </div>
          </header>

          {feedback && (
            <div
              role="status"
              className={`rounded-2xl p-3.5 text-xs sm:text-sm font-medium border ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Add / Edit Form */}
          <section className="cosmic-clay-panel rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                {editingId !== null ? (
                  <>
                    <Pencil className="w-4 h-4 text-amber-300" />
                    <span>تعديل عمل حالي</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-amber-300" />
                    <span>إضافة عمل جديد إلى المجرة</span>
                  </>
                )}
              </h2>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    spaceAudio.playClickChime();
                    resetForm();
                  }}
                  className="text-xs text-slate-300 hover:text-white underline cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="item-planet"
                    className="block text-xs font-bold text-slate-200 mb-1.5"
                  >
                    الكوكب المستهدف
                  </label>
                  <select
                    id="item-planet"
                    value={planet}
                    onChange={(e) => setPlanet(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#151034] border border-violet-300/25 text-sm text-white focus:outline-none focus:border-amber-300/70"
                  >
                    {ADMIN_PLANET_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="item-category"
                    className="block text-xs font-bold text-slate-200 mb-1.5"
                  >
                    التصنيف / القسم (اختياري)
                  </label>
                  <input
                    id="item-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="مثال: فيديوهات إعلانات أو السيرة الذاتية (ATS CV)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/7 border border-violet-300/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {CATEGORY_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCategory(preset)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer transition-colors ${
                          category === preset
                            ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-title"
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  العنوان <span className="text-amber-300">*</span>
                </label>
                <input
                  id="item-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="أدخل عنوان العمل أو المشروع..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/7 border border-violet-300/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70"
                />
              </div>

              <div>
                <label
                  htmlFor="item-description"
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  وصف قصير (اختياري)
                </label>
                <textarea
                  id="item-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="نبذة مختصرة عن العمل أو تفاصيله..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/7 border border-violet-300/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70 resize-y"
                />
              </div>

              {/* Image Upload or Paste URL */}
              <div className="rounded-2xl p-3.5 bg-white/4 border border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label
                    htmlFor="item-image-url"
                    className="text-xs font-bold text-slate-200"
                  >
                    صورة العمل (ارفع صورة مباشرة أو الصق رابطها)
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-violet-500/25 hover:bg-violet-500/35 border border-violet-300/40 text-xs font-bold text-violet-100 cursor-pointer transition-colors disabled:opacity-60"
                    >
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingImage ? 'جاري الرفع...' : 'رفع صورة إلى Supabase'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <input
                    id="item-image-url"
                    type="text"
                    dir="ltr"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... (اختياري)"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/7 border border-violet-300/25 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70 text-left"
                  />

                  {previewImageSrc && (
                    <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#120D28] border border-amber-300/40 shrink-0">
                      <img
                        src={previewImageSrc}
                        alt="معاينة الصورة"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-link-url"
                  className="block text-xs font-bold text-slate-200 mb-1.5"
                >
                  الرابط الخارجي (اختياري — مثال: رابط ريل إنستغرام أو موقع)
                </label>
                <input
                  id="item-link-url"
                  type="text"
                  dir="ltr"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/... (اختياري)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/7 border border-violet-300/25 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/70 text-left"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl p-3.5 bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-100 space-y-1"
                >
                  <div className="font-display font-bold text-rose-200">تعذر الحفظ</div>
                  <div dir="ltr" className="text-left font-mono text-[11px] sm:text-xs break-words">
                    {formError}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={savingForm || uploadingImage}
                  className="cosmic-cta-glow inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl font-display font-bold text-sm text-white cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {savingForm ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : editingId !== null ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>
                    {savingForm
                      ? 'جاري الحفظ...'
                      : editingId !== null
                      ? 'حفظ التعديلات'
                      : 'إضافة العمل للمجرة'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Items List from Supabase */}
          <section className="cosmic-clay-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-amber-300" />
                <span>الأعمال المحفوظة في Supabase ({filteredItems.length})</span>
              </h2>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterPlanet('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    filterPlanet === 'all'
                      ? 'bg-violet-500/30 border-violet-300/60 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  الكل
                </button>
                {ADMIN_PLANET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilterPlanet(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                      filterPlanet === opt.id
                        ? 'bg-violet-500/30 border-violet-300/60 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingItems ? (
              <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-300 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-amber-300" />
                <span>جاري جلب الأعمال من Supabase...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-300">
                لا توجد أعمال مضافة في قاعدة البيانات حتى الآن. استخدم النموذج أعلاه لإضافة أول عمل!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredItems.map((item) => {
                  const safeImg = sanitizeSafeUrl(item.image_url);
                  const safeLink = sanitizeSafeUrl(item.link_url);
                  const isConfirming = confirmDeleteId === item.id;
                  const isDeleting = deletingId === item.id;

                  return (
                    <div
                      key={String(item.id)}
                      className="flex gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/12 hover:border-violet-300/35 transition-colors"
                    >
                      <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#120D28] border border-white/15 shrink-0 flex items-center justify-center">
                        {safeImg ? (
                          <img
                            src={safeImg}
                            alt={item.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageOff className="w-5 h-5 text-slate-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-amber-300 font-semibold">
                            <span>{item.planet}</span>
                            {item.category && (
                              <>
                                <span aria-hidden="true" className="text-slate-500">
                                  ·
                                </span>
                                <span className="text-violet-200">{item.category}</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-sm text-white truncate mt-0.5">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-snug">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleEditClick(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-300/35 text-[11px] font-bold text-violet-100 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>تعديل</span>
                          </button>

                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleDeleteConfirm(item.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>{isDeleting ? 'جاري الحذف...' : 'تأكيد الحذف'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg bg-white/8 text-[11px] text-slate-200 cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-[11px] font-bold text-rose-200 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>حذف</span>
                            </button>
                          )}

                          {safeLink && (
                            <a
                              href={safeLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-[11px] text-amber-200 mr-auto"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>الرابط</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
