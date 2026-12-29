import { useEffect, useState } from 'react';
import { ExternalLink, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ApplicationRecord } from '../types.ts';
import { authFetch } from '../lib/firebase.ts';

interface ApplicationsViewProps {
  user: User | null;
  refreshToken: number;
  onSignIn: () => Promise<void>;
  onNavigate: (path: string) => void;
  onCountChanged: () => void;
}

export default function ApplicationsView({
  user,
  refreshToken,
  onSignIn,
  onNavigate,
  onCountChanged,
}: ApplicationsViewProps) {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      setApplications([]);
      setError(null);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch('/api/applications/me');
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not load applications.');
        }
        if (!cancelled) {
          setApplications(data.applications || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load applications.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user, refreshToken]);

  const handleWithdraw = async (id: number) => {
    setDeletingId(id);
    setError(null);
    try {
      const res = await authFetch(`/api/applications/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to withdraw application.');
      }
      setApplications((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      onCountChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not withdraw application.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <p className="text-xs font-medium text-slate-500">Candidate Portal</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          My applications
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Review every application you have submitted to Cynbit Technologies, persisted securely
          in PostgreSQL.
        </p>
      </header>

      {!user ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Sign in to view your submissions
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Applications are private to your Google account so only you can view or withdraw your
            submitted details.
          </p>
          <button
            type="button"
            onClick={() => onSignIn()}
            className="mt-6 rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Sign in with Google
          </button>
        </section>
      ) : (
        <section className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading your applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                No applications submitted yet
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Explore open engineering and BitElevate internship roles to submit your first
                application.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/careers')}
                className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
              >
                Browse Open Roles
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {applications.map((app) => (
                <article key={app.id} className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Application #{app.id} · Submitted{' '}
                        {new Date(app.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        · Status:{' '}
                        <span className="font-semibold text-emerald-700">
                          {app.status === 'RECEIVED' ? 'Received' : app.status}
                        </span>
                      </p>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                        <a
                          href={`/careers/${app.roleSlug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/careers/${app.roleSlug}`);
                          }}
                          className="hover:text-blue-700"
                        >
                          {app.roleTitle}
                        </a>
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {app.roleDepartment} · {app.roleLocation} · {app.experience}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {confirmDeleteId === app.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingId === app.id}
                            onClick={() => handleWithdraw(app.id)}
                            className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-50"
                          >
                            {deletingId === app.id ? 'Removing...' : 'Confirm withdraw'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(app.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-300 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700">{app.note}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-medium text-blue-700">
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                    >
                      Portfolio / LinkedIn
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    {app.githubUrl && (
                      <a
                        href={app.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        GitHub
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <span className="font-normal text-slate-500">{app.email}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
