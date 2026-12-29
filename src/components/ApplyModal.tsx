import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { RoleItem } from '../types.ts';
import { authFetch } from '../lib/firebase.ts';

interface ApplyModalProps {
  role: RoleItem | null;
  user: User | null;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSubmitted: (roleTitle: string, applicationId: number) => void;
}

const EXPERIENCE_OPTIONS = [
  '0–1 years / Student',
  '1–2 years',
  '2–3 years',
  '3–5 years',
  '5+ years',
];

export default function ApplyModal({
  role,
  user,
  onClose,
  onSignIn,
  onSubmitted,
}: ApplyModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [experience, setExperience] = useState('0–1 years / Student');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (role) {
      setFeedback(null);
      setFullName((prev) => prev || user?.displayName || '');
      setEmail((prev) => prev || user?.email || '');
    }
  }, [role, user]);

  useEffect(() => {
    if (!role) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [role, onClose]);

  if (!role) return null;

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setFeedback(null);
    try {
      await onSignIn();
    } catch {
      setFeedback({ type: 'err', text: 'Sign-in was cancelled or failed. Please try again.' });
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFeedback({ type: 'err', text: 'Please sign in with Google before submitting.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await authFetch('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          roleId: role.id,
          fullName: fullName.trim(),
          email: email.trim(),
          portfolioUrl: portfolioUrl.trim(),
          githubUrl: githubUrl.trim(),
          experience,
          note: note.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not submit application.' });
        return;
      }

      setFeedback({
        type: 'ok',
        text: `Application #${data.applicationId} saved for ${data.roleTitle}.`,
      });
      setPortfolioUrl('');
      setGithubUrl('');
      setNote('');
      onSubmitted(data.roleTitle, data.applicationId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Submission failed.';
      setFeedback({ type: 'err', text: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {role.department} · {role.type} · {role.location}
            </p>
            <h2 id="apply-modal-title" className="mt-1 font-display text-xl font-bold text-slate-900">
              Apply for {role.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!user && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-700">
              Sign in with Google so your application is linked to your account and you can track
              or withdraw it later.
            </p>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-50"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google to Apply'}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="apply-name" className="block text-xs font-medium text-slate-700">
                Full name
              </label>
              <input
                id="apply-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <div>
              <label htmlFor="apply-email" className="block text-xs font-medium text-slate-700">
                Email address
              </label>
              <input
                id="apply-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="apply-portfolio" className="block text-xs font-medium text-slate-700">
              Portfolio or LinkedIn URL
            </label>
            <input
              id="apply-portfolio"
              type="url"
              required
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://linkedin.com/in/your-profile"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="apply-github" className="block text-xs font-medium text-slate-700">
                GitHub URL (optional)
              </label>
              <input
                id="apply-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <div>
              <label htmlFor="apply-exp" className="block text-xs font-medium text-slate-700">
                Experience level
              </label>
              <select
                id="apply-exp"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              >
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="apply-note" className="block text-xs font-medium text-slate-700">
              Recent project or fit summary
            </label>
            <textarea
              id="apply-note"
              required
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Briefly describe something you built that connects to this role (at least 15 characters)..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
          </div>

          {feedback && (
            <div
              className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
              role="status"
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !user}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
