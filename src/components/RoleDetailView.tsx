import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import type { RoleItem } from '../types.ts';
import { buildJobPostingJsonLd } from '../lib/seo.ts';

interface RoleDetailViewProps {
  role: RoleItem;
  relatedRoles: RoleItem[];
  onNavigate: (path: string) => void;
  onQuickApply: (role: RoleItem) => void;
}

export default function RoleDetailView({
  role,
  relatedRoles,
  onNavigate,
  onQuickApply,
}: RoleDetailViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [copied, setCopied] = useState(false);

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://cynbit.in';
  const jsonLd = buildJobPostingJsonLd(role, siteUrl);
  const jsonLdPretty = JSON.stringify(jsonLd, null, 2);

  const copySchema = async () => {
    try {
      await navigator.clipboard.writeText(jsonLdPretty);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="mx-auto max-w-4xl space-y-12">
      <div>
        <a
          href="/careers"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/careers');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all open roles
        </a>
      </div>

      {/* Role Header */}
      <header className="flex flex-col gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            {role.department} · {role.type} · {role.location}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {role.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">Experience required: {role.experience}</p>
        </div>

        <button
          type="button"
          onClick={() => onQuickApply(role)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          Apply for this Role
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      {/* Main Content Grid */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">Role overview</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{role.summary}</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">Key responsibilities</h2>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
              {role.responsibilities.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">Core stack &amp; skills</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {role.skills.map((skill, idx) => (
                <span key={skill}>
                  {idx > 0 && <span className="mx-2 text-slate-300">·</span>}
                  <span>{skill}</span>
                </span>
              ))}
            </p>
          </section>

          {/* Structured Data Preview */}
          <section className="border-t border-slate-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  JobPosting structured data
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Injected server-side into the document head for this route.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSchema((prev) => !prev)}
                className="text-xs font-medium text-blue-700 hover:underline underline-offset-4"
              >
                {showSchema ? 'Hide JSON-LD' : 'Inspect JSON-LD'}
              </button>
            </div>

            {showSchema && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                  <span className="font-mono text-xs text-slate-400">application/ld+json</span>
                  <button
                    type="button"
                    onClick={copySchema}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                  {jsonLdPretty}
                </pre>
              </div>
            )}
          </section>
        </div>

        {/* Linked BitElevate Prep Column */}
        <aside className="space-y-6 lg:col-span-5">
          {role.bitElevatePath && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                {!imgFailed && role.bitElevatePath.imageUrl ? (
                  <img
                    src={role.bitElevatePath.imageUrl}
                    alt={role.bitElevatePath.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-slate-100 p-6 text-sm text-slate-500">
                    {role.bitElevatePath.title}
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="text-xs font-medium text-slate-500">
                  Recommended prep · {role.bitElevatePath.durationWeeks} weeks ·{' '}
                  {role.bitElevatePath.level}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {role.bitElevatePath.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {role.bitElevatePath.summary}
                </p>
                <a
                  href="/bitelevate/paths"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/bitelevate/paths');
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
                >
                  Explore BitElevate track
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          )}

          {/* Cross-linked Related Roles (fixes low internal link count) */}
          {relatedRoles.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-sm font-semibold text-slate-900">Related open roles</h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {relatedRoles.slice(0, 3).map((rel) => (
                  <li key={rel.id} className="py-3 first:pt-0 last:pb-0">
                    <a
                      href={`/careers/${rel.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/careers/${rel.slug}`);
                      }}
                      className="group block"
                    >
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                        {rel.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {rel.department} · {rel.type} · {rel.location}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
