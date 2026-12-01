import React, { useState, useEffect } from 'react';
import {
  Palette,
  Layout,
  Type,
  HelpCircle,
  Save,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  ShieldCheck,
  Sparkles,
  Eye,
} from 'lucide-react';
import Button from '../../components/common/Button';
import {
  DEFAULT_SITE_CONFIG,
  THEME_PRESETS,
  getThemePreset,
  mergeSiteConfig,
  saveSiteConfig,
  resetSiteConfig,
} from '../../services/siteConfigService';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const DESIGNER_TABS = [
  { id: 'brand', label: 'Brand & Theme', icon: Palette },
  { id: 'hero', label: 'Hero & CTA', icon: Type },
  { id: 'sections', label: 'Sections & Layout', icon: Layout },
  { id: 'faq', label: 'FAQs & Footer', icon: HelpCircle },
];

const HERO_STYLES = [
  { id: 'centered', label: 'Centered Light', desc: 'Clean centered headline on light background' },
  { id: 'dark-banner', label: 'Dark Spotlight', desc: 'Bold dark gradient hero card with white text' },
  { id: 'split', label: 'Split Card', desc: 'Left-aligned headline with right feature summary' },
];

const CARD_RADII = [
  { id: 'rounded-lg', label: 'Crisp' },
  { id: 'rounded-xl', label: 'Balanced' },
  { id: 'rounded-2xl', label: 'Soft Rounded' },
];

const SECTION_TOGGLES = [
  { key: 'showValueStrip', label: 'Trust / Value Strip (4 Highlights)' },
  { key: 'showFeaturedNotes', label: 'Study Notes Showcase' },
  { key: 'showCategories', label: 'Subject Categories Grid' },
  { key: 'showFeaturedCourses', label: 'Video Courses Showcase' },
  { key: 'showHowItWorks', label: 'How It Works (4 Steps)' },
  { key: 'showBenefits', label: 'Why Choose Us (3 Cards)' },
  { key: 'showFaq', label: 'Frequently Asked Questions' },
  { key: 'showBottomCta', label: 'Bottom Call-To-Action Banner' },
];

export const AdminSiteDesignerPage = () => {
  const { siteConfig, applySiteConfigLocally } = useSiteConfig();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('brand');
  const [draft, setDraft] = useState(() => mergeSiteConfig(siteConfig));
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setDraft(mergeSiteConfig(siteConfig));
  }, [siteConfig]);

  const activePreset = getThemePreset(draft.theme.primaryColor);
  const adminActor = currentUser?.email || userProfile?.email || currentUser?.uid || 'admin';

  const updateGroup = (group, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!isAdmin) {
      showToast('Only administrators can modify website design.', 'error');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveSiteConfig(draft, adminActor);
      applySiteConfigLocally(saved);
      showToast('Website design published live!', 'success');
    } catch (err) {
      console.error('Save site design error:', err);
      showToast('Could not save website design: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!isAdmin) return;
    setResetting(true);
    try {
      const reset = await resetSiteConfig(adminActor);
      setDraft(reset);
      applySiteConfigLocally(reset);
      showToast('Website design reset to clean defaults.', 'info');
    } catch (err) {
      showToast('Could not reset design: ' + err.message, 'error');
    } finally {
      setResetting(false);
    }
  };

  const addFaq = () => {
    setDraft((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}`,
          question: 'New question',
          answer: 'Write a clear answer here.',
        },
      ],
    }));
  };

  const updateFaq = (index, field, value) => {
    setDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, i) => (i === index ? { ...f, [field]: value } : f)),
    }));
  };

  const removeFaq = (index) => {
    setDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
              <ShieldCheck className="w-3 h-3" />
              Admin-Only CMS
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Website Designer & Content Manager
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Redesign branding, theme colors, hero layout, section visibility, FAQs, and footer live without coding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="outline" icon={ExternalLink}>
              View Live Site
            </Button>
          </a>
          <Button
            size="sm"
            variant="outline"
            icon={RotateCcw}
            isLoading={resetting}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            size="sm"
            icon={Save}
            isLoading={saving}
            onClick={handleSave}
            className="font-bold"
          >
            Save & Publish Design
          </Button>
        </div>
      </div>

      {/* Live Mini Preview Strip */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-slate-500" />
            Live Style Preview ({activePreset.label} • {draft.theme.heroStyle})
          </span>
          <span className="text-[11px] text-slate-400">
            Click &ldquo;Save &amp; Publish Design&rdquo; to apply across the site
          </span>
        </div>

        {draft.brand.announcementEnabled && (
          <div className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold text-center ${activePreset.announcementBg}`}>
            {draft.brand.announcementText}
          </div>
        )}

        <div
          className={`p-5 border ${draft.theme.cardRadius} ${
            draft.theme.heroStyle === 'dark-banner'
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-slate-50 text-slate-900 border-slate-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <span
                className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  draft.theme.heroStyle === 'dark-banner'
                    ? 'bg-white/10 text-white border-white/20'
                    : activePreset.badgeBg
                }`}
              >
                {draft.hero.badge}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                {draft.hero.title}
              </h3>
              <p
                className={`text-xs line-clamp-2 ${
                  draft.theme.heroStyle === 'dark-banner' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {draft.hero.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePreset.primaryBtn}`}>
                {draft.hero.primaryCtaText}
              </span>
              <span
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  draft.theme.heroStyle === 'dark-banner'
                    ? 'border-white/30 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {draft.hero.secondaryCtaText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {DESIGNER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <form onSubmit={handleSave} className="space-y-6">
        {activeTab === 'brand' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Brand Identity & Announcement Bar
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Website / Brand Name
                </label>
                <input
                  type="text"
                  value={draft.brand.name}
                  onChange={(e) => updateGroup('brand', 'name', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Header Sub-Tagline
                </label>
                <input
                  type="text"
                  value={draft.brand.tagline}
                  onChange={(e) => updateGroup('brand', 'tagline', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Support Email (Footer & FAQ)
                </label>
                <input
                  type="email"
                  value={draft.brand.supportEmail}
                  onChange={(e) => updateGroup('brand', 'supportEmail', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.brand.announcementEnabled)}
                    onChange={(e) => updateGroup('brand', 'announcementEnabled', e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>Show Top Announcement Banner</span>
                </label>

                <input
                  type="text"
                  placeholder="e.g. New courses now live! Direct UPI supported."
                  value={draft.brand.announcementText}
                  onChange={(e) => updateGroup('brand', 'announcementText', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Theme Color & Layout Style
              </h3>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Primary Brand Color
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.values(THEME_PRESETS).map((preset) => {
                    const selected = draft.theme.primaryColor === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateGroup('theme', 'primaryColor', preset.id)}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                          selected
                            ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                          style={{ backgroundColor: preset.swatch }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Hero Banner Style
                </span>
                <div className="space-y-2">
                  {HERO_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => updateGroup('theme', 'heroStyle', style.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        draft.theme.heroStyle === style.id
                          ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <strong className="block">{style.label}</strong>
                      <span className="text-[11px] text-slate-500">{style.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Card Corner Style
                </span>
                <div className="flex gap-2">
                  {CARD_RADII.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateGroup('theme', 'cardRadius', opt.id)}
                      className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        draft.theme.cardRadius === opt.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hero' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Hero Section Content
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Top Pill Badge</label>
                <input
                  type="text"
                  value={draft.hero.badge}
                  onChange={(e) => updateGroup('hero', 'badge', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Main Headline</label>
                <textarea
                  rows={2}
                  value={draft.hero.title}
                  onChange={(e) => updateGroup('hero', 'title', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Description</label>
                <textarea
                  rows={3}
                  value={draft.hero.subtitle}
                  onChange={(e) => updateGroup('hero', 'subtitle', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Button Text</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaText}
                    onChange={(e) => updateGroup('hero', 'primaryCtaText', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Button Path</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaLink}
                    onChange={(e) => updateGroup('hero', 'primaryCtaLink', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Button Text</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaText}
                    onChange={(e) => updateGroup('hero', 'secondaryCtaText', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Button Path</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaLink}
                    onChange={(e) => updateGroup('hero', 'secondaryCtaLink', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Bottom Call-To-Action Banner
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Banner Headline</label>
                <input
                  type="text"
                  value={draft.bottomCta.title}
                  onChange={(e) => updateGroup('bottomCta', 'title', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Banner Subtitle</label>
                <textarea
                  rows={3}
                  value={draft.bottomCta.subtitle}
                  onChange={(e) => updateGroup('bottomCta', 'subtitle', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Button Label</label>
                  <input
                    type="text"
                    value={draft.bottomCta.primaryText}
                    onChange={(e) => updateGroup('bottomCta', 'primaryText', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Button Label</label>
                  <input
                    type="text"
                    value={draft.bottomCta.secondaryText}
                    onChange={(e) => updateGroup('bottomCta', 'secondaryText', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="space-y-6">
            {/* Section Visibility Toggles */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Show / Hide Homepage Sections
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SECTION_TOGGLES.map((sec) => (
                  <label
                    key={sec.key}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>{sec.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(draft.sections[sec.key])}
                      onChange={(e) => updateGroup('sections', sec.key, e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 w-4 h-4"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Value Strip Items */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Trust / Value Strip (4 Cards)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {draft.valueStrip.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = draft.valueStrip.map((v, i) =>
                          i === idx ? { ...v, title: e.target.value } : v
                        );
                        setDraft((prev) => ({ ...prev, valueStrip: next }));
                      }}
                      placeholder="Card Title"
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={item.subtitle}
                      onChange={(e) => {
                        const next = draft.valueStrip.map((v, i) =>
                          i === idx ? { ...v, subtitle: e.target.value } : v
                        );
                        setDraft((prev) => ({ ...prev, valueStrip: next }));
                      }}
                      placeholder="Short subtitle"
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* How It Works */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                How It Works Section (4 Steps)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={draft.howItWorks.title}
                  onChange={(e) => updateGroup('howItWorks', 'title', e.target.value)}
                  placeholder="Section Title"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold"
                />
                <input
                  type="text"
                  value={draft.howItWorks.subtitle}
                  onChange={(e) => updateGroup('howItWorks', 'subtitle', e.target.value)}
                  placeholder="Section Subtitle"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {draft.howItWorks.steps.map((step, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400">STEP 0{idx + 1}</span>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const nextSteps = draft.howItWorks.steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        );
                        updateGroup('howItWorks', 'steps', nextSteps);
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-bold"
                    />
                    <textarea
                      rows={2}
                      value={step.description}
                      onChange={(e) => {
                        const nextSteps = draft.howItWorks.steps.map((s, i) =>
                          i === idx ? { ...s, description: e.target.value } : s
                        );
                        updateGroup('howItWorks', 'steps', nextSteps);
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Why Choose Us */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Why Learners Choose Us (3 Cards)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={draft.benefits.title}
                  onChange={(e) => updateGroup('benefits', 'title', e.target.value)}
                  placeholder="Section Title"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold"
                />
                <input
                  type="text"
                  value={draft.benefits.subtitle}
                  onChange={(e) => updateGroup('benefits', 'subtitle', e.target.value)}
                  placeholder="Section Subtitle"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {draft.benefits.items.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const nextItems = draft.benefits.items.map((b, i) =>
                          i === idx ? { ...b, title: e.target.value } : b
                        );
                        updateGroup('benefits', 'items', nextItems);
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-bold"
                    />
                    <textarea
                      rows={3}
                      value={item.description}
                      onChange={(e) => {
                        const nextItems = draft.benefits.items.map((b, i) =>
                          i === idx ? { ...b, description: e.target.value } : b
                        );
                        updateGroup('benefits', 'items', nextItems);
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Frequently Asked Questions ({draft.faqs.length})
                </h3>
                <Button type="button" size="sm" variant="outline" icon={Plus} onClick={addFaq}>
                  Add FAQ
                </Button>
              </div>

              <div className="space-y-3">
                {draft.faqs.map((faq, idx) => (
                  <div key={faq.id || idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        Question {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaq(idx)}
                        className="text-xs text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Footer Content
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Bio / Summary</label>
                <textarea
                  rows={2}
                  value={draft.footer.description}
                  onChange={(e) => updateGroup('footer', 'description', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bottom Right Note</label>
                <input
                  type="text"
                  value={draft.footer.bottomNote}
                  onChange={(e) => updateGroup('footer', 'bottomNote', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="submit" size="md" icon={Save} isLoading={saving} className="font-bold">
            Save & Publish Design
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminSiteDesignerPage;
