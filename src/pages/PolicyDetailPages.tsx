import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, Copy, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { categoriesData } from '../data/recipes';

function PolicyShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-10">
      <SeoHead title={title} description={description} />
      <Link
        to="/profile"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5E3B] hover:text-[#16462B] mb-2.5 py-1.5 pr-3 min-h-[36px] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
        Back to Profile
      </Link>
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C615C] mb-2.5 flex items-center gap-1.5">
        <Link to="/profile" className="hover:text-[#1F5E3B]">Profile</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#1E211E]">{title}</span>
      </nav>
      <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E211E] mb-4">
        {title}
      </h1>
      <div className="bg-white rounded-2xl p-5 sm:p-7 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)] space-y-5 text-[15px] leading-relaxed text-[#1E211E]/90">
        {children}
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <PolicyShell
      title="About App"
      description="Learn about ALL MATKA, a static, fast, account-free recipe discovery web app featuring Indian and global home cooking."
    >
      <p>
        <strong>ALL MATKA</strong> is a fast, static, app-style cookbook built to make everyday
        recipe discovery calm, uncluttered, and accessible without logins, pop-ups, or backend
        tracking.
      </p>
      <p>
        Inspired by the warmth of traditional clay-pot cooking, our collection brings together{' '}
        <strong className="tabular-nums">{categoriesData.totalRecipes.toLocaleString()}</strong>{' '}
        unique recipes spanning Indian classics, vegetarian meals, non-vegetarian favorites, and
        global cuisines across Breakfast, Lunch, Dinner, Snacks, and Desserts.
      </p>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#1E211E] mb-2">
          Built for Cooking, Not Clutter
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-[#5C615C]">
          <li>Adjustable servings that recalculate ingredient quantities instantaneously.</li>
          <li>Interactive checkable ingredient lists and step-by-step instructions.</li>
          <li>Built-in cooking timer with quick presets and a gentle chime.</li>
          <li>Favorites and recently viewed history saved privately in your browser.</li>
          <li>Transparent source attribution, image credits, and license information on every recipe.</li>
        </ul>
      </section>
      <p className="text-sm text-[#5C615C]">
        ALL MATKA does not fabricate star ratings, fake user reviews, or invented nutrition numbers.
      </p>
    </PolicyShell>
  );
}

export function ContactPage() {
  const email = 'hello@allmatka.app';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PolicyShell
      title="Contact Us"
      description="Contact the ALL MATKA team for recipe corrections, photo credit updates, licensing inquiries, or feedback."
    >
      <p>
        Have a recipe correction, an image attribution request, a copyright inquiry, or feedback on
        how to make ALL MATKA more useful in your kitchen? We welcome your message.
      </p>
      <div className="bg-[#F7F4EE] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E8F1EB] text-[#1F5E3B] flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xs text-[#5C615C]">Email</div>
            <a
              href={`mailto:${email}`}
              className="text-sm sm:text-base font-semibold text-[#1E211E] hover:text-[#1F5E3B]"
            >
              {email}
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="h-10 px-4 rounded-xl bg-white hover:bg-[#EFEAE0] text-xs font-semibold text-[#1E211E] inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#1F5E3B]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy email'}
        </button>
      </div>
      <p className="text-sm text-[#5C615C]">
        Because ALL MATKA is a static, frontend-only application without a backend server, there is
        no contact form storing your personal details on any database. Clicking the email address
        opens your preferred mail app directly.
      </p>
    </PolicyShell>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy Policy"
      description="ALL MATKA Privacy Policy — no user accounts, no backend database, and local browser storage only."
    >
      <p className="text-sm text-[#5C615C]">Last updated: December 2026</p>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          1. No Accounts &amp; No Personal Data Collection
        </h2>
        <p>
          ALL MATKA is a static, frontend-only recipe website. We do not offer user accounts,
          login, registration, or user profiles, and we do not operate a backend database that
          collects or stores personal information.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          2. Local Browser Storage
        </h2>
        <p>
          To provide Favorites and Recently Viewed recipes without requiring an account, ALL MATKA
          stores recipe slugs solely in your browser’s <code>localStorage</code>. This data never
          leaves your device and can be cleared at any time from your browser settings or via the
          Saved screen’s history clear control.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          3. Third-Party Image Requests
        </h2>
        <p>
          Some recipe photographs are loaded from properly credited open repositories such as
          Wikimedia Commons and TheMealDB. Those servers may receive standard HTTP requests (such as
          IP address and browser type) when delivering image files. We set{' '}
          <code>referrerPolicy="no-referrer"</code> on recipe images to limit referrer metadata.
        </p>
      </section>
    </PolicyShell>
  );
}

export function TermsPage() {
  return (
    <PolicyShell
      title="Terms and Conditions"
      description="Terms and Conditions governing use of the ALL MATKA static recipe catalog and open-licensed content."
    >
      <p className="text-sm text-[#5C615C]">Last updated: December 2026</p>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          1. Personal Cooking Use
        </h2>
        <p>
          You may browse, search, scale, print, and share recipes on ALL MATKA for personal,
          educational, and everyday cooking purposes.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          2. Open Content &amp; Licenses
        </h2>
        <p>
          Each recipe page specifies its source attribution and license. Recipes and photographs
          from Wikibooks Cookbook and Wikimedia Commons remain governed by their respective Creative
          Commons licenses (such as CC BY-SA 4.0 or CC0). Original ALL MATKA editorial recipes and
          assets remain the property of ALL MATKA.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          3. Attribution &amp; Takedown Requests
        </h2>
        <p>
          If you believe any recipe or image credit requires correction or removal, please contact{' '}
          <a href="mailto:hello@allmatka.app" className="text-[#1F5E3B] font-medium hover:underline">
            hello@allmatka.app
          </a>{' '}
          with the recipe link and supporting details.
        </p>
      </section>
    </PolicyShell>
  );
}

export function DisclaimerPage() {
  return (
    <PolicyShell
      title="Disclaimer"
      description="Allergen, food safety, nutrition, and third-party recipe attribution disclaimer for ALL MATKA."
    >
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          Allergens &amp; Dietary Labels
        </h2>
        <p>
          Vegetarian/Non-Vegetarian classifications and allergen notices are generated from listed
          ingredient text to assist home cooks, not as medical or clinical guarantees. Packaged
          sauces, spice blends, cheeses, and commercial ingredients can contain hidden allergens or
          animal-derived additives. Always inspect product labels directly when cooking for anyone
          with food allergies or strict dietary requirements.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          Nutrition Data
        </h2>
        <p>
          ALL MATKA intentionally omits nutrition numbers unless verified from a reliable source.
          We do not display fabricated calorie, protein, or macronutrient estimates.
        </p>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-[#1E211E] mb-1.5">
          Food Safety &amp; Cooking Times
        </h2>
        <p>
          Cooking times can vary based on cookware (such as earthen clay matkas, cast iron, or
          nonstick pans), altitude, and heat source. Always ensure poultry, meat, and seafood reach
          safe internal cooking temperatures before serving.
        </p>
      </section>
    </PolicyShell>
  );
}
