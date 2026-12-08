# Security

## Reporting a vulnerability

Use the repository's **Security → Report a vulnerability** option to report privately. Do not post credentials, personal data, or exploit details in a public issue. Include the affected version, reproduction steps, and expected impact. The latest `main` branch is the supported version.

## Threat model and controls

ShipDice is a static client application: no accounts, backend, uploads, user-generated public content, runtime dependencies, or AI API credentials. The catalog is bundled and validated at build time and in the browser. User-entered text is inserted with `textContent`, not HTML parsing.

The app still stores an optional nickname, skill level, goal, saved idea identifiers, and recent selection history in browser storage. This is not encrypted or a security boundary. Browser extensions, someone using the same browser profile, or a compromised origin may access it. Do not enter secrets. See [PRIVACY.md](PRIVACY.md).

Protections include:

- Restrictive CSP: same-origin scripts, styles, and catalog requests; no inline script handlers, eval, frames, plugins, external connections, or form submission.
- Header-based frame blocking, MIME sniffing protection, no-referrer policy, restricted browser permissions, and cross-origin isolation headers for opener/resource access.
- HTTPS-only deployment guidance and HSTS configuration for the chosen hostname.
- Bounds on persisted profile and history reads; validation and recovery for corrupt storage.
- Loopback-only development server, public-file allowlist, real-path containment, allowed HTTP methods, and Host validation.
- Read-only CI permissions and commit-pinned GitHub Actions.

## Deployment boundaries

Deploy **only `dist/`** to an HTTPS static host. `vercel.json` and `netlify.toml` are configured for this. Netlify and compatible hosts consume `dist/_headers`; other hosts need equivalent response-header rules. A meta CSP is a fallback, but cannot enforce `frame-ancestors`, HSTS, or other response headers. GitHub Pages does not apply these custom header files.

Check the real deployed responses after launch. DNS, hosting access, GitHub account security, branch permissions, and host/CDN availability remain outside the application. Protect repository and hosting accounts with MFA and limited access. A public repository is not itself a web deployment.

The standalone review HTML embeds exact script/style hashes in its CSP; it does not permit network connections. Local files cannot supply HTTP security headers and are review artifacts, not the preferred deployment format.

## Verification and limits

Automated tests cover traversal attempts, disallowed files and methods, Host restrictions, header configuration consistency, oversized/corrupt storage, catalog validation, filtering, and selection invariants. Browser checks cover normal flows under CSP and literal rendering of an HTML-looking nickname. This is a focused hardening pass, not an independent penetration test or a guarantee against every attack. Browser-storage loss, hostile extensions, compromised hosting, and denial of service are not eliminated by these changes.

References: [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [Netlify headers](https://docs.netlify.com/manage/routing/headers/), [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json), [GitHub Actions security](https://docs.github.com/en/actions/reference/security/secure-use).
