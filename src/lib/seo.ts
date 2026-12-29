import type { RoleItem, SeoRouteReport } from '../types.ts';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOrganizationJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Cynbit Technologies',
    url: siteUrl,
    description:
      'Cynbit Technologies architects scalable digital platforms, autonomous AI agents, and high-performance engineering careers in Jaipur and globally.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Jaipur',
      addressRegion: 'Rajasthan',
      addressCountry: 'IN',
    },
    sameAs: ['https://cynbit.in'],
  };
}

export function buildJobPostingJsonLd(role: RoleItem, siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: role.title,
    description: `${role.summary} Responsibilities include: ${role.responsibilities.join('; ')}.`,
    datePosted: role.createdAt.split('T')[0],
    employmentType: role.type === 'Internship' ? 'INTERN' : 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Cynbit Technologies',
      sameAs: siteUrl,
    },
    jobLocationType: role.location.toLowerCase().includes('remote') ? 'TELECOMMUTE' : undefined,
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jaipur',
        addressRegion: 'Rajasthan',
        addressCountry: 'IN',
      },
    },
    skills: role.skills.join(', '),
    url: `${siteUrl}/careers/${role.slug}`,
  };
}

export function buildRouteSeo(
  pathname: string,
  siteUrl: string,
  roles: RoleItem[],
): SeoRouteReport {
  if (pathname === '/careers') {
    return {
      path: '/careers',
      label: 'Careers Hub',
      title: 'Careers & Internships – Cynbit Technologies',
      description:
        'Match your technical skills to open AI Engineer, Full Stack, Backend, DevOps, UI/UX, and BitElevate internship roles at Cynbit Technologies.',
      canonical: `${siteUrl}/careers`,
      schemaType: 'Organization',
      jsonLd: buildOrganizationJsonLd(siteUrl),
    };
  }

  if (pathname === '/bitelevate/paths') {
    return {
      path: '/bitelevate/paths',
      label: 'BitElevate Paths',
      title: 'BitElevate Career Paths – Cynbit Technologies',
      description:
        'Explore AI, Full Stack, Cloud, and Technical SEO tracks designed by BitElevate and linked directly to active engineering roles at Cynbit.',
      canonical: `${siteUrl}/bitelevate/paths`,
      schemaType: 'Organization',
      jsonLd: buildOrganizationJsonLd(siteUrl),
    };
  }

  if (pathname === '/seo') {
    return {
      path: '/seo',
      label: 'SEO Inspector',
      title: 'SEO & Canonical Architecture Audit – Cynbit Technologies',
      description:
        'Inspect live dynamic sitemap.xml, robots.txt, llms.txt, canonical host redirects, and per-route JobPosting JSON-LD structured data.',
      canonical: `${siteUrl}/seo`,
      schemaType: 'Organization',
      jsonLd: buildOrganizationJsonLd(siteUrl),
    };
  }

  if (pathname === '/applications') {
    return {
      path: '/applications',
      label: 'My Applications',
      title: 'My Applications – Cynbit Careers',
      description:
        'Track your submitted engineering and internship applications stored securely in the Cynbit Careers portal.',
      canonical: `${siteUrl}/applications`,
      schemaType: 'Organization',
      jsonLd: buildOrganizationJsonLd(siteUrl),
    };
  }

  const roleMatch = pathname.match(/^\/careers\/([a-z0-9-]+)\/?$/i);
  if (roleMatch) {
    const found = roles.find((r) => r.slug === roleMatch[1]);
    if (found) {
      return {
        path: `/careers/${found.slug}`,
        label: found.title,
        title: `${found.title} (${found.location}) – Cynbit Careers`,
        description: `${found.title} at Cynbit Technologies (${found.experience}). ${found.summary}`,
        canonical: `${siteUrl}/careers/${found.slug}`,
        schemaType: 'JobPosting',
        jsonLd: buildJobPostingJsonLd(found, siteUrl),
      };
    }
  }

  return {
    path: '/',
    label: 'Home',
    title: 'Cynbit Careers – Engineering Roles & BitElevate Matcher',
    description:
      'Match your skills to AI, Full Stack, Cloud, and Design roles at Cynbit Technologies, explore BitElevate tracks, and verify live SEO architecture.',
    canonical: `${siteUrl}/`,
    schemaType: 'Organization',
    jsonLd: buildOrganizationJsonLd(siteUrl),
  };
}

export function renderHeadTags(report: SeoRouteReport): string {
  const safeTitle = escapeHtml(report.title);
  const safeDesc = escapeHtml(report.description);
  const safeCanonical = escapeHtml(report.canonical);
  const jsonLdString = JSON.stringify(report.jsonLd).replace(/</g, '\\u003c');

  return [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<link rel="canonical" href="${safeCanonical}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Cynbit Technologies" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<script type="application/ld+json">${jsonLdString}</script>`,
  ].join('\n    ');
}
