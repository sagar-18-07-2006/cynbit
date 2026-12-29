import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  createApplicationForUser,
  deleteApplicationForFirebaseUid,
  getAllPaths,
  getAllRoles,
  getApplicationCount,
  getApplicationsForFirebaseUid,
  getMatchedRoles,
  getRoleBySlug,
} from './src/db/queries.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { buildRouteSeo, renderHeadTags } from './src/lib/seo.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

function resolveSiteUrl(req: express.Request): string {
  const configured = process.env['APP_URL']?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = ((req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`).replace(
    /^www\./i,
    '',
  );
  return `${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}`.replace(/\/+$/, '');
}

const MatchSchema = z.object({
  skills: z.array(z.string().trim().min(1)).min(1, 'Select at least one skill to match.'),
  preferredType: z.enum(['ALL', 'Full-Time', 'Internship']).default('ALL'),
});

const ApplicationSchema = z.object({
  roleId: z.coerce.number().int().positive('Please select a valid role.'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().email('Please provide a valid email address.'),
  portfolioUrl: z
    .string()
    .trim()
    .url('Portfolio or LinkedIn URL must start with https:// or http://')
    .refine((u) => /^https?:\/\//i.test(u), 'Portfolio URL must use http or https.'),
  githubUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (u) => !u || (/^https?:\/\//i.test(u) && z.string().url().safeParse(u).success),
      'GitHub URL must be a valid https:// link.',
    ),
  experience: z.string().trim().min(1, 'Select your experience level.'),
  note: z.string().trim().min(15, 'Share at least 15 characters about a project or your fit.'),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Canonical host middleware: enforce single apex host (301 redirect www -> non-www)
  app.use((req, res, next) => {
    const rawHost = ((req.headers['x-forwarded-host'] as string) || req.headers.host || '').split(',')[0].trim();
    if (rawHost.toLowerCase().startsWith('www.')) {
      const canonicalHost = rawHost.replace(/^www\./i, '');
      const proto = ((req.headers['x-forwarded-proto'] as string) || req.protocol || 'https').split(',')[0].trim();
      res.redirect(301, `${proto}://${canonicalHost}${req.originalUrl}`);
      return;
    }
    next();
  });

  // Public Catalog APIs
  app.get('/api/roles', async (_req, res) => {
    try {
      const rows = await getAllRoles();
      res.json({ roles: rows });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load roles.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/roles/:slug', async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim().toLowerCase();
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
        res.status(400).json({ error: 'Invalid role slug.' });
        return;
      }
      const role = await getRoleBySlug(slug);
      if (!role) {
        res.status(404).json({ error: 'Role not found.' });
        return;
      }
      res.json({ role });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load role.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/paths', async (_req, res) => {
    try {
      const paths = await getAllPaths();
      res.json({ paths });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load BitElevate paths.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/match', async (req, res) => {
    try {
      const parsed = MatchSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid match request.' });
        return;
      }
      const recommendations = await getMatchedRoles(parsed.data.skills, parsed.data.preferredType);
      res.json({ recommendations });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to score role matches.';
      res.status(500).json({ error: message });
    }
  });

  // Public aggregate count (zero PII)
  app.get('/api/applications/count', async (_req, res) => {
    try {
      const totalApplications = await getApplicationCount();
      res.json({ totalApplications });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load application count.';
      res.status(500).json({ error: message });
    }
  });

  // Protected applicant endpoints
  app.get('/api/applications/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await getApplicationsForFirebaseUid(req.user!.uid);
      res.json({ applications: rows });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load your applications.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/applications', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = ApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your application details.' });
        return;
      }

      const result = await createApplicationForUser({
        uid: req.user!.uid,
        userEmail: req.user!.email || parsed.data.email,
        displayName: (req.user!.name as string | undefined) || parsed.data.fullName,
        roleId: parsed.data.roleId,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        portfolioUrl: parsed.data.portfolioUrl,
        githubUrl: parsed.data.githubUrl || null,
        experience: parsed.data.experience,
        note: parsed.data.note,
      });

      res.status(201).json({
        message: 'Application submitted successfully.',
        applicationId: result.application.id,
        roleTitle: result.roleTitle,
        application: result.application,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'ROLE_NOT_FOUND') {
        res.status(404).json({ error: 'Selected role no longer exists.' });
        return;
      }
      const message = error instanceof Error ? error.message : 'Failed to submit application.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/applications/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const applicationId = Number(req.params.id);
      if (!Number.isInteger(applicationId) || applicationId <= 0) {
        res.status(400).json({ error: 'Invalid application ID.' });
        return;
      }
      const deleted = await deleteApplicationForFirebaseUid(req.user!.uid, applicationId);
      if (!deleted) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      res.json({ deleted: true, id: applicationId });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to withdraw application.';
      res.status(500).json({ error: message });
    }
  });

  // Live SEO audit endpoint
  app.get('/api/seo/audit', async (req, res) => {
    try {
      const siteUrl = resolveSiteUrl(req);
      const roleRows = await getAllRoles();
      const paths = await getAllPaths();

      const routes = [
        buildRouteSeo('/', siteUrl, roleRows),
        buildRouteSeo('/careers', siteUrl, roleRows),
        buildRouteSeo('/bitelevate/paths', siteUrl, roleRows),
        buildRouteSeo('/seo', siteUrl, roleRows),
        ...roleRows.map((role) => buildRouteSeo(`/careers/${role.slug}`, siteUrl, roleRows)),
      ];

      res.json({
        siteUrl,
        canonicalRedirect: {
          status: 'Active',
          rule: '301 Permanent Redirect (www -> apex)',
          checkedHost: (req.headers['x-forwarded-host'] as string) || req.headers.host || '',
        },
        counts: {
          totalRoutes: routes.length,
          openRoles: roleRows.length,
          bitElevatePaths: paths.length,
          uniqueMetaDescriptions: new Set(routes.map((r) => r.description)).size,
          jobPostingSchemas: routes.filter((r) => r.schemaType === 'JobPosting').length,
        },
        routes,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to build SEO audit.';
      res.status(500).json({ error: message });
    }
  });

  // Technical SEO files: sitemap.xml, robots.txt, llms.txt
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const siteUrl = resolveSiteUrl(req);
      const roleRows = await getAllRoles();
      const today = new Date().toISOString().split('T')[0];

      const entries = [
        { loc: `${siteUrl}/`, lastmod: today, priority: '1.0' },
        { loc: `${siteUrl}/careers`, lastmod: today, priority: '0.9' },
        { loc: `${siteUrl}/bitelevate/paths`, lastmod: today, priority: '0.9' },
        { loc: `${siteUrl}/seo`, lastmod: today, priority: '0.6' },
        ...roleRows.map((r) => ({
          loc: `${siteUrl}/careers/${r.slug}`,
          lastmod: r.createdAt.split('T')[0],
          priority: '0.8',
        })),
      ];

      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries.map(
          (entry) =>
            `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <priority>${entry.priority}</priority>\n  </url>`,
        ),
        '</urlset>',
      ].join('\n');

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(xml);
    } catch (error) {
      console.error('Failed to generate sitemap:', error);
      res.status(500).type('text/plain').send('Failed to generate sitemap.');
    }
  });

  app.get('/robots.txt', (req, res) => {
    const siteUrl = resolveSiteUrl(req);
    res
      .type('text/plain; charset=utf-8')
      .send(`User-agent: *\nAllow: /\nDisallow: /api/applications/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  });

  app.get('/llms.txt', async (req, res) => {
    try {
      const siteUrl = resolveSiteUrl(req);
      const roleRows = await getAllRoles();
      const pathRows = await getAllPaths();

      const lines = [
        '# Cynbit Technologies — Careers & BitElevate Hub',
        '',
        '> AI automation, digital platform architecture, and structured engineering internship tracks based in Jaipur, India and remote globally.',
        '',
        '## Primary Routes',
        `- [Home](${siteUrl}/): Architecture overview and SEO upgrade summary`,
        `- [Careers Hub](${siteUrl}/careers): Interactive skill-to-role matcher and application workflow`,
        `- [BitElevate Paths](${siteUrl}/bitelevate/paths): Structured learning tracks linked directly to roles`,
        `- [Sitemap](${siteUrl}/sitemap.xml): Dynamic XML sitemap generated from PostgreSQL`,
        '',
        '## Open Roles',
        ...roleRows.map((r) => `- [${r.title}](${siteUrl}/careers/${r.slug}): ${r.department} · ${r.type} · ${r.location}`),
        '',
        '## BitElevate Tracks',
        ...pathRows.map((p) => `- ${p.title} (${p.durationWeeks} weeks, ${p.level}): ${p.summary}`),
        '',
      ];

      res.type('text/plain; charset=utf-8').send(lines.join('\n'));
    } catch (error) {
      console.error('Failed to generate llms.txt:', error);
      res.status(500).type('text/plain').send('Failed to generate llms.txt.');
    }
  });

  // Frontend middleware (Vite in dev, static dist in prod) with per-route SEO head injection
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        const siteUrl = resolveSiteUrl(req);
        let roleRows: Awaited<ReturnType<typeof getAllRoles>> = [];
        try {
          roleRows = await getAllRoles();
        } catch {
          roleRows = [];
        }
        const pathname = req.originalUrl.split('?')[0] || '/';
        const report = buildRouteSeo(pathname, siteUrl, roleRows);
        const headTags = renderHeadTags(report);
        template = template.replace(
          /<!--SSR_HEAD_START-->[\s\S]*?<!--SSR_HEAD_END-->/,
          `<!--SSR_HEAD_START-->\n    ${headTags}\n    <!--SSR_HEAD_END-->`,
        );
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (error) {
        vite.ssrFixStacktrace(error as Error);
        next(error);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', async (req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      let template = fs.readFileSync(indexPath, 'utf-8');
      const siteUrl = resolveSiteUrl(req);
      let roleRows: Awaited<ReturnType<typeof getAllRoles>> = [];
      try {
        roleRows = await getAllRoles();
      } catch {
        roleRows = [];
      }
      const report = buildRouteSeo(req.path, siteUrl, roleRows);
      const headTags = renderHeadTags(report);
      template = template.replace(
        /<!--SSR_HEAD_START-->[\s\S]*?<!--SSR_HEAD_END-->/,
        `<!--SSR_HEAD_START-->\n    ${headTags}\n    <!--SSR_HEAD_END-->`,
      );
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(template);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cynbit Careers server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
