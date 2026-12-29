import { useMemo, useState } from 'react';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import type { RoleItem } from '../types.ts';

interface CareersViewProps {
  initialRoles: RoleItem[];
  onNavigate: (path: string) => void;
  onQuickApply: (role: RoleItem) => void;
}

const ALL_SKILLS = [
  'TypeScript',
  'Next.js',
  'React',
  'Python',
  'LLM',
  'Vector Search',
  'PostgreSQL',
  'Docker',
  'AWS',
  'API Design',
  'CI/CD',
  'Linux',
  'UI/UX',
  'Figma',
  'SEO',
  'Analytics',
  'Git',
];

export default function CareersView({ initialRoles, onNavigate, onQuickApply }: CareersViewProps) {
  const [roles, setRoles] = useState<RoleItem[]>(initialRoles);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'Full-Time' | 'Internship'>('ALL');
  const [search, setSearch] = useState('');
  const [matching, setMatching] = useState(false);
  const [hasMatched, setHasMatched] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  // Sync initial roles if they arrive after mount and user hasn't run matcher yet
  const sourceRoles = hasMatched ? roles : initialRoles;

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
    setMatchError(null);
  };

  const runMatcher = async () => {
    if (selectedSkills.length === 0) {
      setMatchError('Select at least one skill above to rank your best-fit roles.');
      return;
    }

    setMatching(true);
    setMatchError(null);
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: selectedSkills,
          preferredType: typeFilter,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMatchError(data.error || 'Could not compute role matches.');
        return;
      }
      setRoles(data.recommendations);
      setHasMatched(true);
    } catch {
      setMatchError('Network error while contacting the matching API.');
    } finally {
      setMatching(false);
    }
  };

  const resetMatcher = () => {
    setSelectedSkills([]);
    setTypeFilter('ALL');
    setSearch('');
    setHasMatched(false);
    setMatchError(null);
    setRoles(initialRoles);
  };

  const filteredRoles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sourceRoles.filter((role) => {
      const matchesType = typeFilter === 'ALL' || role.type === typeFilter;
      if (!matchesType) return false;
      if (!query) return true;
      return (
        role.title.toLowerCase().includes(query) ||
        role.department.toLowerCase().includes(query) ||
        role.location.toLowerCase().includes(query) ||
        role.skills.some((s) => s.toLowerCase().includes(query))
      );
    });
  }, [sourceRoles, typeFilter, search]);

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">Careers &amp; BitElevate Matching</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find your best-fit role at Cynbit
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Select the tools and disciplines you already work with to rank active roles via the
          server-side matcher and see which BitElevate track closes any remaining gap.
        </p>
      </header>

      {/* Interactive Skill Matcher Panel */}
      <section
        aria-label="Skill-to-role matcher"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-700" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Select your skills ({selectedSkills.length} selected)
            </h2>
          </div>
          {(selectedSkills.length > 0 || hasMatched || search || typeFilter !== 'ALL') && (
            <button
              type="button"
              onClick={resetMatcher}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {ALL_SKILLS.map((skill) => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSkill(skill)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-white'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 md:flex-row md:items-center">
          <button
            type="button"
            onClick={runMatcher}
            disabled={matching}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-50"
          >
            {matching ? 'Scoring matches...' : 'Rank Matching Roles'}
          </button>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, team, location, or skill..."
              aria-label="Search open roles"
              className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
          </div>

          <div
            role="tablist"
            aria-label="Role type filter"
            className="inline-flex items-center rounded-lg bg-slate-100 p-1 shrink-0"
          >
            {(['ALL', 'Full-Time', 'Internship'] as const).map((tab) => {
              const active = typeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTypeFilter(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'ALL' ? 'All Roles' : tab}
                </button>
              );
            })}
          </div>
        </div>

        {matchError && (
          <p className="mt-3 text-sm text-rose-700" role="alert">
            {matchError}
          </p>
        )}
      </section>

      {/* Role Results */}
      <section aria-label="Open roles">
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <span className="font-mono font-medium text-slate-900 tabular-nums">{filteredRoles.length}</span>{' '}
            {filteredRoles.length === 1 ? 'role' : 'roles'}
            {hasMatched ? ' · Sorted by skill match score' : ''}
          </span>
          {hasMatched && (
            <span className="font-medium text-blue-700">
              Matched against {selectedSkills.length} selected {selectedSkills.length === 1 ? 'skill' : 'skills'}
            </span>
          )}
        </div>

        {filteredRoles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No roles match your current filter
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Clear your search term or switch back to All Roles to explore every opening.
            </p>
            <button
              type="button"
              onClick={resetMatcher}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              Show All Roles
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredRoles.map((role) => (
              <article
                key={role.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-xs font-medium text-slate-500">
                      {role.department} · {role.type} · {role.location}
                    </p>
                    {hasMatched && typeof role.matchScore === 'number' && (
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                          role.matchScore >= 60
                            ? 'text-emerald-700'
                            : role.matchScore >= 25
                              ? 'text-blue-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {role.matchScore}% match
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    <a
                      href={`/careers/${role.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/careers/${role.slug}`);
                      }}
                      className="hover:text-blue-700 transition-colors"
                    >
                      {role.title}
                    </a>
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">Experience: {role.experience}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{role.summary}</p>

                  {/* Clean unboxed skill list */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <p className="text-xs leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-900">Core skills: </span>
                      {role.skills.map((skill, idx) => {
                        const matched = role.matchedSkills?.includes(skill);
                        return (
                          <span key={skill}>
                            {idx > 0 && <span className="mx-1.5 text-slate-300">·</span>}
                            <span className={matched ? 'font-semibold text-emerald-700' : ''}>
                              {skill}
                            </span>
                          </span>
                        );
                      })}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  {role.bitElevatePath ? (
                    <a
                      href="/bitelevate/paths"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/bitelevate/paths');
                      }}
                      className="text-xs font-medium text-blue-700 hover:underline underline-offset-4"
                    >
                      Prep: {role.bitElevatePath.title}
                    </a>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-4">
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
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      Apply
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
