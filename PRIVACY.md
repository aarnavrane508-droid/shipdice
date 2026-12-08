# Privacy

ShipDice does not create accounts or send your profile and saved ideas to an application server. It uses no analytics, advertising scripts, external fonts, cookies, or third-party AI services.

## What stays in your browser

| Storage key | Contents | Purpose |
| --- | --- | --- |
| `shipdice:profile:v1` | Optional nickname, skill level, building goal | Personalize the welcome and initial filters |
| `shipdice:v1` | Saved idea IDs and up to 1,000 recent idea IDs | Maintain the shortlist and avoid repeats |
| `shipdice:welcome-skipped` (session storage) | Skip preference | Avoid repeating setup within the tab session |

You can skip the profile entirely. If storage is blocked, the app falls back to memory for the visit. Clear the site's browser data to remove all stored preferences and saves. These values are not encrypted and are not synchronized across devices.

## Network and links

The hosted site requests its own HTML, styles, scripts, logo, and bundled idea catalog. Your hosting provider may log ordinary request information such as IP address, user agent, URL, and timestamp; retention depends on that provider. Filters and displayed idea identifiers appear in URLs and may therefore be present in browser history or hosting logs. Nicknames and saved lists are not added to URLs.

Quote source links open third-party websites only when clicked, with a no-referrer policy. Those websites have their own privacy practices. Copy Brief and Copy Link write to the clipboard only when you request them.
