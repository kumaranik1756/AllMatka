import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  FileText,
  Info,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { APP_LOGO_PATH, categoriesData } from '../data/recipes';

const PROFILE_ITEMS = [
  {
    to: '/privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'No accounts or tracking servers — local storage only',
    icon: ShieldCheck,
  },
  {
    to: '/about',
    title: 'About App',
    subtitle: 'Our mission, static architecture, and open recipe curation',
    icon: Info,
  },
  {
    to: '/terms',
    title: 'Terms & Conditions',
    subtitle: 'Usage guidelines, open licenses, and attribution',
    icon: FileText,
  },
  {
    to: '/contact',
    title: 'Contact Us',
    subtitle: 'Reach ALL MATKA for corrections or photo credits',
    icon: Mail,
  },
  {
    to: '/disclaimer',
    title: 'Disclaimer',
    subtitle: 'Allergen, nutrition, and third-party licensing notice',
    icon: AlertCircle,
  },
];

export function PolicyHubPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-8">
      <SeoHead
        title="Profile & App Info"
        description="ALL MATKA app info, Privacy Policy, About App, Terms & Conditions, Contact Us, and Disclaimer — no login required."
      />

      {/* Brand / App Header Card */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)] flex items-center gap-4 mb-6">
        <div className="w-14 h-14 shrink-0 flex items-center justify-center">
          <img
            src={APP_LOGO_PATH}
            alt="ALL MATKA logo"
            className="w-full h-full object-contain bg-transparent mix-blend-multiply"
          />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold text-[#1E211E] leading-tight">
            ALL MATKA
          </h1>
          <p className="text-xs sm:text-[13px] text-[#5C615C] mt-0.5 tabular-nums">
            {categoriesData.totalRecipes.toLocaleString()} verified recipes · Offline-ready static app
          </p>
        </div>
      </div>

      {/* APK Settings-style clickable list rows */}
      <section aria-label="App information and policies">
        <h2 className="text-xs font-semibold text-[#5C615C] px-1 mb-2 tracking-wide">
          App Information &amp; Legal
        </h2>
        <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)] divide-y divide-[#1E211E]/[0.07]">
          {PROFILE_ITEMS.map(({ to, title, subtitle, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3.5 px-4 py-4 min-h-[64px] hover:bg-[#F7F4EE]/70 active:bg-[#EFEAE0]/70 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#E8F1EB] text-[#1F5E3B] flex items-center justify-center shrink-0">
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-semibold text-[#1E211E] leading-snug">
                  {title}
                </div>
                <div className="text-xs text-[#5C615C] truncate mt-0.5">{subtitle}</div>
              </div>
              <ChevronRight className="w-[18px] h-[18px] text-[#5C615C] shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Catalog Summary & Open Sources */}
      <section className="mt-6">
        <h2 className="text-xs font-semibold text-[#5C615C] px-1 mb-2 tracking-wide">
          Recipe Collection &amp; Attribution
        </h2>
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E211E] mb-3">
            <BookOpen className="w-4 h-4 text-[#1F5E3B]" />
            Verified Static Catalog
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm pb-4 border-b border-[#1E211E]/[0.07]">
            <div>
              <dt className="text-xs text-[#5C615C]">Total Unique</dt>
              <dd className="font-semibold text-[#1E211E] tabular-nums">
                {categoriesData.totalRecipes.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C615C]">Vegetarian</dt>
              <dd className="font-semibold text-[#1F5E3B] tabular-nums">
                {categoriesData.diets[0]?.count.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C615C]">Non-Veg</dt>
              <dd className="font-semibold text-[#A9411A] tabular-nums">
                {categoriesData.diets[1]?.count.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C615C]">Indian Cuisine</dt>
              <dd className="font-semibold text-[#1E211E] tabular-nums">
                {categoriesData.files.indian.toLocaleString()}
              </dd>
            </div>
          </dl>

          <ul className="mt-3.5 space-y-2 text-xs text-[#5C615C]">
            {categoriesData.sources.map((src) => (
              <li key={src.name} className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-[#1E211E]">{src.name}</span>
                <span>{src.license}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-center text-xs text-[#5C615C] mt-6">
        © {new Date().getFullYear()} ALL MATKA. Static recipe collection.
      </p>
    </div>
  );
}
