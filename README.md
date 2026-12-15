# callumthomas.ca

My portfolio site: a single page built with plain HTML, CSS and a little JavaScript. No framework, no build step.

## What's in it

```
public/
  index.html    the page
  styles.css    styles
  dots.js       background animation
  images/       logos and images
  llms.txt      index for AI tools
  index.md      résumé as Markdown
  resume.json   résumé as JSON
wrangler.jsonc  Cloudflare config (serves public/ as static assets)
```

## Run it locally

Open `public/index.html` in a browser, or serve the folder:

```
npx serve public
```

## Deploy

The site is served by Cloudflare from `public/` as-is:

```
npx wrangler deploy
```

When you edit the résumé, update `index.html`, `index.md` and `resume.json` together so they match.
