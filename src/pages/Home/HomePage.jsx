import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Video,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Layers,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import Button from '../../components/common/Button';
import ProductCard from '../../components/common/ProductCard';
import CourseCard from '../../components/common/CourseCard';
import CategoryCard from '../../components/common/CategoryCard';
import { Accordion, AccordionItem } from '../../components/common/Accordion';
import { getPublishedNotes } from '../../services/notesService';
import { getPublishedCourses } from '../../services/coursesService';
import { getCategories } from '../../services/categoriesService';
import { useSiteConfig } from '../../context/SiteConfigContext';

const VALUE_ICONS = [Layers, QrCode, Smartphone, CheckCircle2];
const VALUE_ICON_STYLES = [
  'bg-indigo-50 text-indigo-600',
  'bg-emerald-50 text-emerald-600',
  'bg-sky-50 text-sky-600',
  'bg-amber-50 text-amber-600',
];

const BENEFIT_ICONS = [FileText, ShieldCheck, Smartphone];
const BENEFIT_STYLES = [
  'bg-indigo-50 text-indigo-600',
  'bg-emerald-50 text-emerald-600',
  'bg-sky-50 text-sky-600',
];

export const HomePage = () => {
  const { siteConfig, themePreset } = useSiteConfig();
  const [featuredNotes, setFeaturedNotes] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  useEffect(() => {
    const loadCatalog = async () => {
      setLoadingCatalog(true);
      try {
        const [notes, courses, cats] = await Promise.all([
          getPublishedNotes(),
          getPublishedCourses(),
          getCategories(),
        ]);
        setFeaturedNotes(notes.slice(0, 4));
        setFeaturedCourses(courses.slice(0, 3));
        setCategories(cats.filter((c) => c.enabled !== false).slice(0, 8));
      } catch (err) {
        console.error('Error loading homepage catalog:', err);
      } finally {
        setLoadingCatalog(false);
      }
    };
    loadCatalog();
  }, []);

  const { hero, theme, sections, valueStrip, howItWorks, benefits, faqs, bottomCta } = siteConfig;
  const cardRadius = theme?.cardRadius || 'rounded-xl';
  const heroStyle = theme?.heroStyle || 'centered';

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* ======================================================== */}
      {/* SECTION 1 — HERO (Supports Centered, Dark Spotlight & Split) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {heroStyle === 'dark-banner' ? (
          <div className={`bg-slate-900 ${cardRadius} p-8 sm:p-14 text-center text-white space-y-6 shadow-lg border border-slate-800`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{hero.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
              {hero.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link to={hero.primaryCtaLink || '/notes'} className="w-full sm:w-auto">
                <Button size="lg" variant="custom" className={`w-full sm:w-auto shadow-xs gap-2 font-bold ${themePreset.primaryBtn}`}>
                  <FileText className="w-4 h-4" />
                  <span>{hero.primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <Link to={hero.secondaryCtaLink || '/courses'} className="w-full sm:w-auto">
                <Button size="lg" variant="outlineLight" className="w-full sm:w-auto gap-2 border-white/25">
                  <Video className="w-4 h-4" />
                  <span>{hero.secondaryCtaText}</span>
                </Button>
              </Link>
            </div>
          </div>
        ) : heroStyle === 'split' ? (
          <div className={`bg-white ${cardRadius} border border-slate-200/90 p-8 sm:p-12 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
            <div className="lg:col-span-7 space-y-5">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${themePreset.badgeBg}`}>
                <BookOpen className="w-3.5 h-3.5" />
                <span>{hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {hero.title}
              </h1>

              <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                {hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <Link to={hero.primaryCtaLink || '/notes'} className="w-full sm:w-auto">
                  <Button size="lg" variant="custom" className={`w-full sm:w-auto shadow-xs gap-2 font-bold ${themePreset.primaryBtn}`}>
                    <FileText className="w-4 h-4" />
                    <span>{hero.primaryCtaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>

                <Link to={hero.secondaryCtaLink || '/courses'} className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2">
                    <Video className="w-4 h-4 text-slate-500" />
                    <span>{hero.secondaryCtaText}</span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className={`lg:col-span-5 bg-gradient-to-br ${themePreset.ctaGradient} ${cardRadius} p-6 text-white space-y-4`}>
              <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                What You Get
              </span>
              <div className="space-y-3 text-xs">
                {valueStrip.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 bg-white/10 rounded-lg p-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-sm">{item.title}</strong>
                      <span className="opacity-85">{item.subtitle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${themePreset.badgeBg}`}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>{hero.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {hero.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              {hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link to={hero.primaryCtaLink || '/notes'} className="w-full sm:w-auto">
                <Button size="lg" variant="custom" className={`w-full sm:w-auto shadow-xs gap-2 font-bold ${themePreset.primaryBtn}`}>
                  <FileText className="w-4 h-4" />
                  <span>{hero.primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <Link to={hero.secondaryCtaLink || '/courses'} className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2">
                  <Video className="w-4 h-4 text-slate-500" />
                  <span>{hero.secondaryCtaText}</span>
                </Button>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* SECTION 2 — TRUST / VALUE STRIP */}
      {/* ======================================================== */}
      {sections.showValueStrip && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`bg-white ${cardRadius} border border-slate-200/90 py-5 px-6 sm:px-8 shadow-2xs`}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-slate-700">
              {valueStrip.map((item, idx) => {
                const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                const style = VALUE_ICON_STYLES[idx % VALUE_ICON_STYLES.length];
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${style}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-snug">{item.title}</p>
                      <p className="text-[11px] text-slate-600">{item.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 3 — FEATURED NOTES */}
      {/* ======================================================== */}
      {sections.showFeaturedNotes && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.accentText}`}>
                Study Materials
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Study Notes & Guides
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Concise revision sheets and structured reference guides.
              </p>
            </div>
            <Link
              to="/notes"
              className={`text-xs sm:text-sm font-semibold flex items-center gap-1 group self-start sm:self-auto ${themePreset.accentText} ${themePreset.accentHoverText}`}
            >
              <span>View all notes</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {!loadingCatalog && featuredNotes.length === 0 ? (
            <div className={`bg-white ${cardRadius} border border-slate-200/90 p-8 text-center space-y-3`}>
              <p className="text-sm font-semibold text-slate-700">
                No study notes published yet.
              </p>
              <p className="text-xs text-slate-500">
                Check back soon or browse available video courses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredNotes.map((note) => (
                <ProductCard key={note.id} note={note} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 4 — CATEGORIES SECTION */}
      {/* ======================================================== */}
      {sections.showCategories && categories.length > 0 && (
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.accentText}`}>
              Explore By Subject
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Browse Curated Categories
            </h2>
            <p className="text-sm text-slate-600">
              Find notes, revision guides, and video lessons organized by topic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 5 — FEATURED COURSES */}
      {/* ======================================================== */}
      {sections.showFeaturedCourses && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.accentText}`}>
                Comprehensive Learning
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Video Courses
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Self-paced video modules accompanied by structured study notes.
              </p>
            </div>
            <Link
              to="/courses"
              className={`text-xs sm:text-sm font-semibold flex items-center gap-1 group self-start sm:self-auto ${themePreset.accentText} ${themePreset.accentHoverText}`}
            >
              <span>View all courses</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {!loadingCatalog && featuredCourses.length === 0 ? (
            <div className={`bg-white ${cardRadius} border border-slate-200/90 p-8 text-center space-y-3`}>
              <p className="text-sm font-semibold text-slate-700">
                No video courses published yet.
              </p>
              <p className="text-xs text-slate-500">
                New courses are added regularly — stay tuned!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 6 — HOW IT WORKS */}
      {/* ======================================================== */}
      {sections.showHowItWorks && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 rounded-2xl p-8 sm:p-12 text-white">
            <div className="text-center max-w-xl mx-auto space-y-2 mb-12">
              <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.darkEyebrow}`}>
                {howItWorks.eyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {howItWorks.title}
              </h2>
              <p className="text-sm text-slate-400">
                {howItWorks.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              {howItWorks.steps.map((step, idx) => (
                <div key={idx} className="space-y-3">
                  <span className={`text-2xl font-black font-mono ${themePreset.stepNumber}`}>
                    0{idx + 1}
                  </span>
                  <h3 className="text-base font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 7 — WHY THIS PLATFORM */}
      {/* ======================================================== */}
      {sections.showBenefits && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.accentText}`}>
              {benefits.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {benefits.title}
            </h2>
            <p className="text-sm text-slate-600">
              {benefits.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.items.map((item, idx) => {
              const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
              const style = BENEFIT_STYLES[idx % BENEFIT_STYLES.length];
              return (
                <div key={idx} className={`bg-white ${cardRadius} border border-slate-200/90 p-6 space-y-3 shadow-2xs`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${style}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 8 — FAQ */}
      {/* ======================================================== */}
      {sections.showFaq && faqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${themePreset.accentText}`}>
              Common Inquiries
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600">
              Answers regarding Google Sign-In, UPI UTR verification, and access.
            </p>
          </div>

          <div className={`bg-white ${cardRadius} border border-slate-200/90 p-6 shadow-2xs`}>
            <Accordion>
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.id || index} title={faq.question} defaultOpen={index === 0}>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* SECTION 9 — BOTTOM CALL TO ACTION */}
      {/* ======================================================== */}
      {sections.showBottomCta && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`bg-gradient-to-r ${themePreset.ctaGradient} rounded-2xl p-8 sm:p-12 text-center text-white space-y-5 shadow-lg`}>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {bottomCta.title}
            </h2>
            <p className={`text-sm max-w-xl mx-auto leading-relaxed ${themePreset.ctaSubtext}`}>
              {bottomCta.subtitle}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to={hero.primaryCtaLink || '/notes'}>
                <Button size="lg" variant="custom" className={`w-full sm:w-auto bg-white hover:bg-slate-100 font-bold shadow-xs ${themePreset.ctaBtnText}`}>
                  {bottomCta.primaryText}
                </Button>
              </Link>
              <Link to={hero.secondaryCtaLink || '/courses'}>
                <Button size="lg" variant="outlineLight" className="w-full sm:w-auto font-semibold">
                  {bottomCta.secondaryText}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
