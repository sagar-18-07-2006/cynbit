import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BitElevatePathItem, RoleItem } from '../types.ts';

interface HomeViewProps {
  roles: RoleItem[];
  paths: BitElevatePathItem[];
  totalApplications: number;
  onNavigate: (path: string) => void;
  onQuickApply: (role: RoleItem) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_cynbit_studio_1798530209168.jpg';

export default function HomeView({
  roles,
  paths,
  totalApplications,
  onNavigate,
  onQuickApply,
}: HomeViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);

  const featuredRoles = roles.slice(0, 4);

  return (
    <div className="space-y-20">
      {/* Editorial Hero Split */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium text-slate-500">
            Cynbit Technologies · Jaipur &amp; Remote
          </p>
          <h1
            className="mt-4 font-display font-bold tracking-tight text-slate-900"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.45rem)', lineHeight: 1.08 }}
          >
            Engineering careers paired with BitElevate pathways
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
            Match your current technical skills to open AI, full-stack, cloud, and product design
            roles, track applications in PostgreSQL, and verify canonical redirects, dynamic
            sitemaps, and JobPosting schema on every route.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/careers')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Match Your Skills
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="/bitelevate/paths"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/bitelevate/paths');
              }}
              className="inline-flex items-center text-sm font-medium text-slate-700 whitespace-nowrap underline underline-offset-4 decoration-slate-300 hover:text-slate-900 hover:decoration-slate-900"
            >
              Browse BitElevate tracks
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-full lg:aspect-auto">
            {!heroFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Minimalist Cynbit Technologies software engineering studio in natural morning light"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[280px] flex-col items-start justify-end bg-gradient-to-br from-slate-100 via-slate-200 to-blue-50 p-8">
                <p className="font-display text-xl font-semibold text-slate-900">
                  Cynbit Engineering Studio
                </p>
                <p className="mt-1 text-sm text-slate-600">Jaipur, Rajasthan · Global Remote</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Proof Strip (full width directly below hero split) */}
      <section className="grid grid-cols-2 gap-6 border-y border-slate-200 py-8 md:grid-cols-4">
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {roles.length}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Active engineering &amp; intern roles</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {paths.length}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Linked BitElevate learning tracks</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            301
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Canonical www-to-apex redirect</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {totalApplications}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Applications recorded in database</p>
        </div>
      </section>

      {/* Asymmetric Bento: Architecture Upgrades */}
      <section>
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Technical fixes delivered in this architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Every audit finding from the Cynbit careers funnel is resolved in running server code
            and database relationships rather than static mockups.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 md:col-span-2">
            <div>
              <p className="text-xs font-medium text-slate-500">01 · Matching Engine &amp; Database</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                Server-scored skill matcher connected to BitElevate tracks
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
                Candidates pick skills they already know, score every open role in real time via
                PostgreSQL, see exact missing skills, and jump straight into the corresponding
                BitElevate preparation track before applying.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('/careers')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
              >
                Open the interactive matcher
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7">
            <div>
              <p className="text-xs font-medium text-slate-500">02 · Canonical Hygiene</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                Single-host 301 middleware
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Incoming <span className="font-mono text-xs text-slate-800">www.</span> traffic
                permanently redirects to the canonical apex host, eliminating duplicate HTTP 200
                URLs across crawlers.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('/seo')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
              >
                Inspect live SEO rules
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7">
            <div>
              <p className="text-xs font-medium text-slate-500">03 · Crawler Discovery</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                Dynamic XML sitemap &amp; llms.txt
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                New roles inserted in PostgreSQL immediately populate{' '}
                <span className="font-mono text-xs text-slate-800">/sitemap.xml</span>,{' '}
                <span className="font-mono text-xs text-slate-800">/robots.txt</span>, and{' '}
                <span className="font-mono text-xs text-slate-800">/llms.txt</span>.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-4 text-sm font-medium">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 hover:underline underline-offset-4"
              >
                Open sitemap.xml
              </a>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 md:col-span-2">
            <div>
              <p className="text-xs font-medium text-slate-500">04 · Structured Data &amp; Internal Linking</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                Unique per-route meta descriptions and JobPosting JSON-LD
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
                Each role detail page injects unique server-rendered title, canonical URL,
                OpenGraph metadata, and valid JobPosting structured data while cross-linking
                directly to related roles and BitElevate tracks to eliminate orphan depth-2 pages.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('/careers/ai-engineer')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
              >
                Preview AI Engineer schema page
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Featured Roles Directory */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Current openings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore full-time engineering positions and BitElevate internship cohorts.
            </p>
          </div>
          <a
            href="/careers"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/careers');
            }}
            className="text-sm font-medium text-blue-700 hover:underline underline-offset-4 whitespace-nowrap"
          >
            View all {roles.length} roles
          </a>
        </div>

        <div className="divide-y divide-slate-200">
          {featuredRoles.map((role) => (
            <div
              key={role.id}
              className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <a
                  href={`/careers/${role.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/careers/${role.slug}`);
                  }}
                  className="font-display text-lg font-semibold text-slate-900 hover:text-blue-700"
                >
                  {role.title}
                </a>
                <p className="mt-1 text-xs text-slate-500">
                  {role.department} · {role.type} · {role.experience} · {role.location}
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <a
                  href={`/careers/${role.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/careers/${role.slug}`);
                  }}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Details
                </a>
                <button
                  type="button"
                  onClick={() => onQuickApply(role)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 whitespace-nowrap transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                >
                  Quick Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
