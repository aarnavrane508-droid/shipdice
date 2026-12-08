<p align="center">
  <img src="assets/logo.svg" width="64" height="64" alt="ShipDice logo">
</p>

![ShipDice — Something worth building.](assets/github-banner.svg)

<p align="center">
  <strong>Choose a direction. Spin an idea. Make it yours.</strong><br>
  A focused project idea instrument for people who want to build.
</p>

<p align="center">
  <a href="https://github.com/aarnavrane508-droid/shipdice/actions/workflows/ci.yml"><img src="https://github.com/aarnavrane508-droid/shipdice/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  &nbsp;198 project briefs · 30 domains · Zero runtime dependencies
</p>

---

## Live website

**[Use ShipDice → shipdice.pages.dev](https://shipdice.pages.dev/)**

Hosted on Cloudflare Pages. Updates pushed by the owner to `main` automatically build and deploy using `npm run build`, with `dist/` as the published directory.

## From “what should I build?” to a project brief

ShipDice gives you a project and 3–5 concrete objectives. You choose the architecture, tools, and implementation. Set your domain, skill level, and scope; spin the dial; save a brief or take it straight to your editor.

- **Technical depth:** 108 engineering briefs spanning systems, databases, distributed systems, networking, security, compilers, infrastructure, data, ML, web, mobile, and graphics.
- **Practical products:** 54 startup and hackathon concepts for local businesses, circular economies, accessibility, public services, livelihoods, and community logistics. Each names a real user group and scopes an achievable pilot; these are original concepts, not validated startup opportunities.
- **Room for creativity:** 36 additional briefs across everyday domains. No generated filler or mandatory stack.
- **Focused discovery:** exact filters, explicit empty states, and a selection cycle that avoids repeats until the matching pool is exhausted.
- **Local by design:** optional preferences and saved ideas stay in your browser. No account, analytics, or AI API key.
- **Considered interface:** dark grayscale surfaces, Stone controls, a rotating selector, keyboard navigation, reduced motion, and sourced Stoic quotes.

Every new engineering domain covers all nine skill-level/size combinations. Scope and difficulty are independent: a small project can still investigate a hard technical problem.

The six practical-product domains also cover every skill/size combination. Start with one shop, campus, or community partner, test whether the workflow helps, and expand from evidence.

## Run locally

Use **Node.js 24 LTS** (CI), or a supported Node.js version 22 or newer.

```sh
git clone https://github.com/aarnavrane508-droid/shipdice.git
cd shipdice
npm run dev
```

Open **http://127.0.0.1:4173**. No dependency installation is required. Serve the development app over HTTP; opening the source `index.html` directly will not load its catalog.

```sh
npm test          # Functional, simulation, catalog, and security checks
npm run build     # Validate and create a clean dist/ directory
npm run review    # Create a self-contained HTML review and source bundle
```

The standalone review is generated at `review/ShipDice-review/ShipDice.html`. Send that file to a reviewer, or zip the containing folder. It embeds its scripts, styles, logo, and catalog. Generated reviews and build output are intentionally excluded from Git.

## Project spectrum

| Area | Examples |
| --- | --- |
| Systems & distributed computing | User-space filesystem, consensus log simulator, partitioned key-value service |
| Databases & data engineering | Versioned storage engine, mini query engine, event-time window processor |
| Networking & security | Routing simulator, reliable delivery protocol, authorization policy engine |
| Compilers & infrastructure | Optimizing bytecode compiler, incremental build compiler, desired-state controller |
| ML & graphics | Tiny autodiff engine, similarity search benchmark, software rasterizer |
| Web & mobile | Collaborative editor, offline inventory client, resumable media transfer |
| Startup & hackathon products | Repair Status Link, Surplus Pickup Window, Accessible Venue Guide, Local Apprenticeship Board, Community Tool Library |

## Deploy

Deploy **only `dist/`**, using `npm run build` as the build command. Assets use relative URLs, including for subdirectory hosting.

| Host | Included configuration |
| --- | --- |
| Cloudflare Pages (live) | GitHub `main`, `npm run build`, output `dist/`, security headers from `dist/_headers` |
| Vercel | `vercel.json`: build/output settings and security response headers |
| Netlify | `netlify.toml` plus generated `dist/_headers` |
| Other static hosts | Serve `dist/` over HTTPS and apply equivalent response headers |

A GitHub repository is not automatically a live deployment. GitHub Pages does not apply the included custom header rules; the HTML CSP fallback covers only part of the protection. See [SECURITY.md](SECURITY.md) before choosing a host.

## Privacy & security

ShipDice has no application server or credentials. It **does store** an optional nickname, preferences, saved idea IDs, and recent selection history locally. Browser storage is not encrypted; clear the site's browser data to remove it. Hosting providers may retain ordinary request logs. Read the [privacy details](PRIVACY.md).

The application uses text-only content rendering, bounded storage reads, strict resource policies, protected external links, and a hardened loopback development server. Deployment configuration adds CSP, framing protection, MIME sniffing protection, no-referrer, permissions restrictions, and HSTS. CI has read-only permissions and commit-pinned Actions.

These measures reduce risk; they are not a claim that the site is unhackable. [Report vulnerabilities privately](https://github.com/aarnavrane508-droid/shipdice/security/advisories/new), and see the [security model and limitations](SECURITY.md).

## Validation

**33 automated tests** include 49,600 seeded selections across 496 filter combinations, 10,000 selections with changing filters, and 4,950 full-library selections. Checks cover catalog coverage, repetition, persistence failure, navigation, profile validation, dial geometry, traversal attempts, HTTP method/Host restrictions, and deployment header consistency.

The 12 original general-interest domains still have 72 unfilled skill/size combinations. Empty results are shown honestly. Simulation verifies selection behavior, not whether every brief makes a strong portfolio project. Editorial feedback remains welcome.

## Repository map

```text
assets/          Logo and GitHub banner
src/             Browser interface, selection engine, storage, quotes
data/           Curated project catalog
scripts/         Build, local server, review packaging, catalog authoring
test/           Node.js tests and seeded simulations
.github/         CI and Action update configuration
```

## Contributing

ShipDice is maintained exclusively by [@aarnavrane508-droid](https://github.com/aarnavrane508-droid). External code contributions are not accepted. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the maintenance policy. Security reports remain welcome through the private reporting channel.

**License:** no open-source license has been selected. Public visibility does not grant a general reuse license. Quoted historical excerpts retain their linked attribution and translation metadata.

made by @aarnavrane
