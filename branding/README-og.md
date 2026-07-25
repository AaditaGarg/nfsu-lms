# Social share card

When an NFSU LMS link is pasted into WhatsApp, LinkedIn, X/Twitter, Slack, iMessage or
Discord, the preview shows `lms-js/public/og-cover.jpg` (1200×630) plus the Open Graph
tags in `lms-js/index.html`.

## Regenerating the image

`og-card.html` is the source. Edit the copy or styling there, open it in a browser to
check, then screenshot it at exactly 1200×630:

```bash
CHROME=~/.cache/puppeteer/chrome-headless-shell/*/chrome-headless-shell-mac-arm64/chrome-headless-shell
"$CHROME" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files \
  --force-device-scale-factor=1 --window-size=1200,630 \
  --screenshot=og-card.png --virtual-time-budget=3000 "file://$PWD/branding/og-card.html"

sips -s format jpeg -s formatOptions 88 og-card.png --out lms-js/public/og-cover.jpg
```

Any headless-Chrome screenshot tool works — the only requirements are a 1200×630
viewport at device scale factor 1, and keeping the output under ~300 KB (WhatsApp
skips previews for large images).

## Changing the domain

The tags in `lms-js/index.html` hardcode `https://nfsu-lms.web.app` because `og:image`
must be an absolute URL — crawlers do not resolve relative paths, and a build-time env
var would silently break the card in any environment where it is unset (`.env` is
gitignored). When a custom domain is added, replace that origin in all five places:
`canonical`, `og:url`, `og:image`, `twitter:image`, and the comment.

## Per-page cards

Firebase Hosting rewrites every route to `index.html`, so all URLs currently share this
one card. Distinct previews for individual courses or certificates would need
prerendering or a Cloud Function that injects per-route tags when it detects a crawler
user-agent.
