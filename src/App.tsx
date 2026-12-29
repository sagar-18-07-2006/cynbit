import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, logOut, signInWithGoogle } from './lib/firebase.ts';
import type { BitElevatePathItem, RoleItem } from './types.ts';
import Navbar from './components/Navbar.tsx';
import Footer from './components/Footer.tsx';
import HomeView from './components/HomeView.tsx';
import CareersView from './components/CareersView.tsx';
import RoleDetailView from './components/RoleDetailView.tsx';
import BitElevateView from './components/BitElevateView.tsx';
import ApplicationsView from './components/ApplicationsView.tsx';
import SeoAuditView from './components/SeoAuditView.tsx';
import ApplyModal from './components/ApplyModal.tsx';

function normalizePath(rawPath: string): string {
  const clean = rawPath.split('?')[0].split('#')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [paths, setPaths] = useState<BitElevatePathItem[]>([]);
  const [totalApplications, setTotalApplications] = useState<number>(0);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [applyRole, setApplyRole] = useState<RoleItem | null>(null);
  const [applicationsRefresh, setApplicationsRefresh] = useState<number>(0);

  const navigate = useCallback((to: string) => {
    const nextPath = normalizePath(to);
    if (nextPath !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', nextPath);
    }
    setCurrentPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const refreshCount = useCallback(async () => {
    try {
      const res = await fetch('/api/applications/count');
      if (res.ok) {
        const data = await res.json();
        setTotalApplications(Number(data.totalApplications ?? 0));
      }
    } catch {
      // Keep previous count if refresh fails silently
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      setDataLoading(true);
      setDataError(null);
      try {
        const [rolesRes, pathsRes, countRes] = await Promise.all([
          fetch('/api/roles'),
          fetch('/api/paths'),
          fetch('/api/applications/count'),
        ]);
        if (!rolesRes.ok || !pathsRes.ok) {
          throw new Error('Unable to load careers catalog from database.');
        }
        const [rolesData, pathsData, countData] = await Promise.all([
          rolesRes.json(),
          pathsRes.json(),
          countRes.ok ? countRes.json() : Promise.resolve({ totalApplications: 0 }),
        ]);
        if (!cancelled) {
          setRoles(rolesData.roles || []);
          setPaths(pathsData.paths || []);
          setTotalApplications(Number(countData.totalApplications ?? 0));
        }
      } catch (err) {
        if (!cancelled) {
          setDataError(err instanceof Error ? err.message : 'Failed to load data.');
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    };
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep document title & canonical tag synced on SPA transitions
  useEffect(() => {
    const origin = window.location.origin;
    const roleMatch = currentPath.match(/^\/careers\/([a-z0-9-]+)$/i);
    let title = 'Cynbit Careers – Engineering Roles & BitElevate Matcher';
    if (currentPath === '/careers') {
      title = 'Careers & Internships – Cynbit Technologies';
    } else if (currentPath === '/bitelevate/paths') {
      title = 'BitElevate Career Paths – Cynbit Technologies';
    } else if (currentPath === '/seo') {
      title = 'SEO & Canonical Architecture Audit – Cynbit Technologies';
    } else if (currentPath === '/applications') {
      title = 'My Applications – Cynbit Careers';
    } else if (roleMatch) {
      const matched = roles.find((r) => r.slug === roleMatch[1]);
      if (matched) {
        title = `${matched.title} (${matched.location}) – Cynbit Careers`;
      }
    }
    document.title = title;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${origin}${currentPath}`;
  }, [currentPath, roles]);

  const handleSignIn = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const handleSignOut = useCallback(async () => {
    await logOut();
  }, []);

  const roleDetailMatch = currentPath.match(/^\/careers\/([a-z0-9-]+)$/i);
  const activeRoleDetail = roleDetailMatch
    ? roles.find((r) => r.slug === roleDetailMatch[1]) || null
    : null;

  const renderContent = () => {
    if (dataLoading) {
      return (
        <div className="space-y-6 py-8">
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-5 w-1/2 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="grid gap-5 pt-4 md:grid-cols-2">
            <div className="h-52 animate-pulse rounded-2xl bg-slate-200/60" />
            <div className="h-52 animate-pulse rounded-2xl bg-slate-200/60" />
          </div>
        </div>
      );
    }

    if (dataError) {
      return (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
          <h1 className="font-display text-xl font-bold text-rose-900">Unable to load Cynbit Careers</h1>
          <p className="mt-2 text-sm text-rose-800">{dataError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Reload page
          </button>
        </div>
      );
    }

    if (currentPath === '/careers') {
      return (
        <CareersView
          initialRoles={roles}
          onNavigate={navigate}
          onQuickApply={(role) => setApplyRole(role)}
        />
      );
    }

    if (roleDetailMatch) {
      if (!activeRoleDetail) {
        return (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900">Role not found</h1>
            <p className="mt-2 text-sm text-slate-600">
              That position may have been filled or moved. Browse all active openings below.
            </p>
            <button
              type="button"
              onClick={() => navigate('/careers')}
              className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
            >
              View Open Roles
            </button>
          </div>
        );
      }

      const relatedRoles = roles.filter((r) => r.id !== activeRoleDetail.id);
      return (
        <RoleDetailView
          role={activeRoleDetail}
          relatedRoles={relatedRoles}
          onNavigate={navigate}
          onQuickApply={(role) => setApplyRole(role)}
        />
      );
    }

    if (currentPath === '/bitelevate/paths') {
      return <BitElevateView paths={paths} onNavigate={navigate} />;
    }

    if (currentPath === '/applications') {
      return (
        <ApplicationsView
          user={user}
          refreshToken={applicationsRefresh}
          onSignIn={handleSignIn}
          onNavigate={navigate}
          onCountChanged={refreshCount}
        />
      );
    }

    if (currentPath === '/seo') {
      return <SeoAuditView onNavigate={navigate} />;
    }

    return (
      <HomeView
        roles={roles}
        paths={paths}
        totalApplications={totalApplications}
        onNavigate={navigate}
        onQuickApply={(role) => setApplyRole(role)}
      />
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB] text-slate-900">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:py-16">
        {renderContent()}
      </main>

      <Footer onNavigate={navigate} />

      <ApplyModal
        role={applyRole}
        user={user}
        onClose={() => setApplyRole(null)}
        onSignIn={handleSignIn}
        onSubmitted={() => {
          setApplicationsRefresh((n) => n + 1);
          refreshCount();
        }}
      />
    </div>
  );
}
