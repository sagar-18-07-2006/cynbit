interface FooterProps {
  onNavigate: (path: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-display text-lg font-bold tracking-tight text-slate-900"
            >
              Cynbit
            </a>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              AI automation, full-stack digital architecture, and structured engineering careers
              headquartered in Jaipur, Rajasthan with remote teams globally.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-2">
            <div>
              <h3 className="font-display text-xs font-semibold text-slate-900">Platform</h3>
              <ul className="mt-3 space-y-2.5 text-slate-600">
                <li>
                  <a
                    href="/careers"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/careers');
                    }}
                    className="hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    Open Roles
                  </a>
                </li>
                <li>
                  <a
                    href="/bitelevate/paths"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/bitelevate/paths');
                    }}
                    className="hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    BitElevate Paths
                  </a>
                </li>
                <li>
                  <a
                    href="/applications"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/applications');
                    }}
                    className="hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    My Applications
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold text-slate-900">Search &amp; Crawlers</h3>
              <ul className="mt-3 space-y-2.5 text-slate-600">
                <li>
                  <a
                    href="/seo"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/seo');
                    }}
                    className="hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    SEO Audit
                  </a>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    /sitemap.xml
                  </a>
                </li>
                <li>
                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    /robots.txt
                  </a>
                </li>
                <li>
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs hover:text-slate-900 hover:underline underline-offset-4"
                  >
                    /llms.txt
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Cynbit Technologies. Jaipur, Rajasthan, India.</p>
          <p>Canonical URL hygiene · Dynamic structured data</p>
        </div>
      </div>
    </footer>
  );
}
