import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BitElevatePathItem } from '../types.ts';

interface BitElevateViewProps {
  paths: BitElevatePathItem[];
  onNavigate: (path: string) => void;
}

export default function BitElevateView({ paths, onNavigate }: BitElevateViewProps) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-12">
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">BitElevate by Cynbit Technologies</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Structured learning paths linked directly to open roles
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Every BitElevate track pairs hands-on repository milestones with daily pull-request
          reviews, bridging directly to active engineering, AI, and growth positions at Cynbit.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        {paths.map((track) => (
          <article
            key={track.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
              {!failedImages[track.id] && track.imageUrl ? (
                <img
                  src={track.imageUrl}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [track.id]: true }))}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-100 p-6 text-center text-sm font-medium text-slate-500">
                  {track.title}
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {track.durationWeeks} weeks · {track.level}
                </p>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900">{track.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{track.summary}</p>
                <p className="mt-4 text-xs leading-relaxed text-slate-600">
                  <span className="font-medium text-slate-900">Skills: </span>
                  {track.skills.join(' · ')}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-900">Linked Cynbit roles</p>
                {track.roles.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">No active openings linked yet.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {track.roles.map((r) => (
                      <li key={r.id}>
                        <a
                          href={`/careers/${r.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/careers/${r.slug}`);
                          }}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
                        >
                          {r.title}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Not sure which track fits your background?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Use the Careers skill matcher to score open roles against your existing stack and jump
            directly to the track covering your missing skills.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/careers')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
        >
          Open Skill Matcher
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}
