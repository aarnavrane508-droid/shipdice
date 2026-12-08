# Maintenance policy

ShipDice should get builders from indecision to action with minimal friction.

## Owner-only code maintenance

Only the repository owner, `aarnavrane508-droid` (maker credit: `@aarnavrane`), maintains and changes this codebase. External code contributions and pull requests are not accepted. The repository remains public for viewing; public visibility does not grant permission to push to this repository or a general license to reuse its code.

Automated dependency-update pull requests are disabled. Dependency and GitHub Actions updates are reviewed and applied manually by the owner. CI verifies changes with read-only repository permissions, and Cloudflare Pages deploys the owner's `main` branch.

The guidance below is for the owner's maintenance work. Private security reports remain welcome through the channel in [SECURITY.md](SECURITY.md).

## Local development

Use Node.js 24 LTS (the CI version). Run `npm run dev`, `npm test`, and `npm run build`. There are no packages to install. Keep changes focused and record relevant validation results.

## Adding project briefs

Edit `data/ideas.json`. Use a unique kebab-case ID, a clear title and problem statement, one domain, a skill level (`beginner`, `intermediate`, `advanced`), a size (`small`, `medium`, `large`), and 3–5 measurable objectives.

Size means scope; skill means conceptual difficulty. A small advanced project can investigate one hard invariant. Avoid near-duplicate briefs, prescribed stacks, paid-service requirements, and unsupported promises. Preserve stable IDs so saved ideas continue to work. `scripts/expand-catalog.js` contains the authored technical seed expansion and only appends IDs that are missing; it does not overwrite existing editorial changes.

`scripts/expand-impact-catalog.js` contains the practical-product expansion with the same append-only behavior. For these briefs, name the intended user and a bounded first release. Include real workflow needs such as stale information, cancellations, access control, or conflicting requests. Do not imply validated demand, guaranteed social impact, or regulatory readiness.

## Interface and security

Keep the grayscale/Stone visual direction and small amber quote treatment. Respect keyboard navigation, reduced motion, and mobile layouts. Render content as text; do not introduce HTML injection sinks or third-party scripts without a reviewed need. If headers change, update `scripts/security-headers.js`, run `node scripts/configure-hosting.js`, and keep the HTML meta policy consistent.

See [SECURITY.md](SECURITY.md) for private vulnerability reports. Review the project's licensing status before reusing or distributing it; no open-source license has been granted yet.
