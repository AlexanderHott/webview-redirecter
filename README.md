# Webview Redirecter

Small Astro site that redirects visitors to `PUBLIC_TARGET_URL` unless they are in a targeted in-app browser. In that case, it shows localized instructions for opening the page in Safari, Chrome, or another regular browser.

Production routes:

- `/` - English
- `/fr/` - French
- `/de/` - German
- `/nl/` - Dutch

## Production Deploy With Vercel CLI

Install and sign in to the Vercel CLI:

```sh
npm i -g vercel
vercel login
```

From the project root, link the directory to a Vercel project:

```sh
vercel link
```

Use the detected Astro settings when prompted:

- Framework preset: `Astro`
- Install command: `bun install`
- Build command: `bun run build`
- Output directory: `dist`

Add the production target URL:

```sh
vercel env add PUBLIC_TARGET_URL production
```

Deploy to Production:

```sh
vercel deploy --prod
```

Test the production URL returned by the command at `/`, `/fr/`, `/de/`, and `/nl/`.

`PUBLIC_TARGET_URL` is embedded into the static Astro output during the build. If you change it in Vercel, run `vercel deploy --prod` again.

## Troubleshooting

If the page shows `Missing PUBLIC_TARGET_URL`, the variable is missing from Production. Add it with `vercel env add PUBLIC_TARGET_URL production`, then deploy again.

If a deployment fails, inspect recent errors:

```sh
vercel logs --deployment <deployment-url> --level error
```
