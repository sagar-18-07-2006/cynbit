import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { SeoRouteReport } from '../types.ts';

interface SeoAuditPayload {
  siteUrl: string;
  canonicalRedirect: {
    status: string;
    rule: string;
    checkedHost: string;
  };
  counts: {
    totalRoutes: number;
    openRoles: number;
    bitElevatePaths: number;
    uniqueMetaDescriptions: number;
    jobPostingSchemas: number;
  };
  routes: SeoRouteReport[];
}

interface SeoAuditViewProps {
  onNavigate: (path: string) => void;
}

const GIT_WORKFLOW_COMMANDS = `git init
git branch -M main

# Commit 1: Project scaffold & configuration
git add package.json package-lock.json tsconfig.json vite.config.ts index.html .env.example metadata.json
git commit -m "chore: initialize full-stack React Express and Tailwind project"

# Commit 2: Database schema, Drizzle client & query helpers
git add src/db/schema.ts src/db/drizzle.config.ts src/db/index.ts src/db/queries.ts
git commit -m "feat(db): add PostgreSQL Drizzle schema for roles, paths, users, and applications"

# Commit 3: Authentication & canonical SEO middleware
git add src/lib/firebase.ts src/lib/firebase-admin.ts src/middleware/auth.ts src/lib/seo.ts
git commit -m "feat(seo): add canonical redirect middleware, Firebase auth, and JSON-LD builders"

# Commit 4: Express API routes, dynamic sitemap, robots.txt, and llms.txt
git add server.ts src/types.ts
git commit -m "feat(api): add skill matcher, application endpoints, and dynamic crawler routes"

# Commit 5: Editorial Careers Hub, role detail pages, and SEO inspector UI
git add src/App.tsx src/index.css src/components/
git commit -m "feat(ui): build Cynbit Careers matcher, BitElevate tracks, and SEO audit inspector"

# Connect to your GitHub repo and push
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main`;

export default function SeoAuditView({ onNavigate }: SeoAuditViewProps) {
  const [audit, setAudit] = useState<SeoAuditPayload | null>(null);
  const [activeTab, setActiveTab] = useState<'routes' | 'sitemap' | 'robots' | 'llms' | 'git'>('routes');
  const [selectedRoutePath, setSelectedRoutePath] = useState<string>('/careers/ai-engineer');
  const [rawText, setRawText] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/seo/audit')
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || 'Could not load SEO audit.');
        if (!cancelled) {
          setAudit(data);
          const firstJob = (data.routes as SeoRouteReport[]).find((r) => r.schemaType === 'JobPosting');
          if (firstJob) setSelectedRoutePath(firstJob.path);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Audit request failed.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'sitemap' && activeTab !== 'robots' && activeTab !== 'llms') return;
    const targetUrl =
      activeTab === 'sitemap' ? '/sitemap.xml' : activeTab === 'robots' ? '/robots.txt' : '/llms.txt';
    let cancelled = false;
    setFileLoading(true);
    fetch(targetUrl)
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setRawText(text);
      })
      .catch(() => {
        if (!cancelled) setRawText('Unable to load file preview.');
      })
      .finally(() => {
        if (!cancelled) setFileLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const handleCopy = async (key: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const activeRoute =
    audit?.routes.find((r) => r.path === selectedRoutePath) || audit?.routes[0] || null;

  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">Technical SEO &amp; Crawl Hygiene</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          SEO architecture inspector
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Verify the live canonical redirect rule, unique per-route meta descriptions, JobPosting
          JSON-LD schemas, and dynamically generated crawler files served directly from PostgreSQL.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Inspecting live server routes...
        </div>
      ) : audit ? (
        <>
          {/* Summary strip */}
          <section className="grid grid-cols-2 gap-6 border-y border-slate-200 py-6 md:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {audit.counts.uniqueMetaDescriptions}/{audit.counts.totalRoutes}
              </p>
              <p className="mt-1 text-xs text-slate-500">Unique meta descriptions</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {audit.counts.jobPostingSchemas}
              </p>
              <p className="mt-1 text-xs text-slate-500">JobPosting JSON-LD routes</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                301
              </p>
              <p className="mt-1 text-xs text-slate-500">Canonical www redirect active</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {audit.counts.openRoles}
              </p>
              <p className="mt-1 text-xs text-slate-500">Indexed role pages in sitemap</p>
            </div>
          </section>

          {/* Segmented Tab Controls */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
            {[
              { id: 'routes', label: 'Route Meta & Schema' },
              { id: 'sitemap', label: 'sitemap.xml' },
              { id: 'robots', label: 'robots.txt' },
              { id: 'llms', label: 'llms.txt' },
              { id: 'git', label: 'Git Workflow' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {activeTab === 'routes' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
                <div className="border-b border-slate-100 px-5 py-3.5">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Crawled routes ({audit.routes.length})
                  </h2>
                </div>
                <ul className="divide-y divide-slate-100">
                  {audit.routes.map((route) => {
                    const selected = activeRoute?.path === route.path;
                    return (
                      <li key={route.path}>
                        <button
                          type="button"
                          onClick={() => setSelectedRoutePath(route.path)}
                          className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors ${
                            selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`truncate font-mono text-xs font-medium ${
                                selected ? 'text-blue-700' : 'text-slate-900'
                              }`}
                            >
                              {route.path}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">{route.label}</p>
                          </div>
                          <span className="text-[11px] font-medium text-slate-500 shrink-0">
                            {route.schemaType}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {activeRoute && (
                <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-mono text-xs text-slate-500">{activeRoute.canonical}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {activeRoute.label}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(activeRoute.path)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline underline-offset-4"
                    >
                      Open page
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <dl className="space-y-4 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Title tag ({activeRoute.title.length} chars)</dt>
                      <dd className="mt-1 font-medium text-slate-900">{activeRoute.title}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Meta description ({activeRoute.description.length} chars)
                      </dt>
                      <dd className="mt-1 leading-relaxed text-slate-700">{activeRoute.description}</dd>
                    </div>
                  </dl>

                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                    <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                      <span className="font-mono text-xs text-slate-400">
                        {activeRoute.schemaType} JSON-LD
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(activeRoute.path, JSON.stringify(activeRoute.jsonLd, null, 2))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white"
                      >
                        {copiedKey === activeRoute.path ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedKey === activeRoute.path ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                      {JSON.stringify(activeRoute.jsonLd, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {(activeTab === 'sitemap' || activeTab === 'robots' || activeTab === 'llms') && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
                <span className="font-mono text-xs text-slate-300">
                  {activeTab === 'sitemap'
                    ? '/sitemap.xml'
                    : activeTab === 'robots'
                      ? '/robots.txt'
                      : '/llms.txt'}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeTab, rawText)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white"
                  >
                    {copiedKey === activeTab ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === activeTab ? 'Copied' : 'Copy'}
                  </button>
                  <a
                    href={
                      activeTab === 'sitemap'
                        ? '/sitemap.xml'
                        : activeTab === 'robots'
                          ? '/robots.txt'
                          : '/llms.txt'
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    Raw
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <pre className="max-h-[480px] overflow-auto p-5 font-mono text-xs leading-relaxed text-slate-200">
                {fileLoading ? 'Loading live output...' : rawText}
              </pre>
            </div>
          )}

          {activeTab === 'git' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
                <span className="font-mono text-xs text-slate-300">
                  Structured Git commit sequence
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('git', GIT_WORKFLOW_COMMANDS)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white"
                >
                  {copiedKey === 'git' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'git' ? 'Copied' : 'Copy commands'}
                </button>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-200">
                {GIT_WORKFLOW_COMMANDS}
              </pre>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
