# Wordisan — Copywriting Portfolio

A one-page portfolio with two sections:

1. **Brand Voice Writing** — annotated samples. Click a card and it opens a full-screen reader showing the brand's voice framework at top, the article below, and Google-Docs-style margin comments that highlight phrases and explain which voice trait each one demonstrates.
2. **SEO Writing** — a grid of ranking articles, each linking out to the live post with its click/impression stats.

The site is a **static site** — there's no database and no server. A small build script reads the files in `/content` and generates `public/index.html`. Hosting is free.

---

## Editing your name, bio, and links

Open `build.js` and edit the `SITE` block near the top:

```js
const SITE = {
  name: 'Turner Wordisan',
  role: 'Brand Voice & SEO Copywriter',
  tagline: '...',
  email: 'you@example.com',          // <- change this
  linkedin: 'https://linkedin.com/in/your-handle',  // <- and this
};
```

Then run `npm run build`.

---

## Adding a new SEO post

Open `content/seo-posts.json` and add an object to the list. Copy an existing one and change the fields:

```json
{
  "title": "Your Article Headline",
  "client": "Client Name",
  "location": "City, ST",
  "url": "https://livesite.com/the-post/",
  "published": "2025, last updated March 2026",
  "clicks": "1,234",
  "impressions": "98,765"
}
```

Run `npm run build`. The grid centers any leftover tiles automatically, so any number of posts looks right.

---

## Adding a new Brand Voice post (the annotated kind)

1. Drop the article's featured image into `public/images/` (JPG or PNG).
2. Create a new file in `content/brand-voice/`, e.g. `acme-co.html`. Copy an existing one as a template.
3. The file has two parts:

### The META block (at the very top, inside `<!-- ... -->`)

```html
<!--
  META
  brand: Acme Co
  oneLine: One sentence describing their voice.
  image: /images/acme-co.jpg
  liveUrl: https://acme.com/the-post/      (leave blank if not published)
  accent: gold
  traits:
    - title: Trait Name
      body: One sentence explaining the trait.
    - title: Another Trait
      body: Explanation.
  END META
-->
```

### The article body (everything after the META block)

Write the post in simple HTML: `<h1>`, `<h2>`, `<h3>`, `<p>`, `<ul><li>`, `<table>`.

**To add a margin comment**, wrap the exact phrase in a `<mark>` tag with a `data-note`:

```html
<p>Some normal copy. <mark data-note="Punchy and declarative — short sentence that lands">Most homeowners are wrong.</mark> More copy.</p>
```

- The text inside `<mark>` gets the gold highlight in the article.
- The `data-note` text becomes the blue comment card in the right margin, automatically aligned to the highlight.
- Add as many as you want; they stack and align on their own.

Run `npm run build` and the new post appears as a card in the Brand Voice section.

---

## Previewing locally

```bash
npm run dev
```

This builds the site and serves it at `http://localhost:3000`. Open that in your browser. (The annotation alignment only works in a browser, not by opening the HTML file directly.)

---

## Deploying to Vercel (free, automatic HTTPS)

You already have a Vercel account. Two ways:

### Option A — through the Vercel website (easiest)
1. Push this folder to a GitHub repo.
2. On vercel.com, click **Add New → Project**, import the repo.
3. Vercel reads `vercel.json` automatically. Click **Deploy**.

### Option B — from the command line
```bash
npm i -g vercel
vercel        # first run links the project
vercel --prod # deploys to production
```

### Connecting your domain (turnerswordisan.com — bought through Squarespace)

Your domain was purchased through **Squarespace**, but the site is hosted on **Vercel**. You need to point the Squarespace domain at Vercel. This is the one step that has to be done by hand.

**Step 1 — Add the domain in Vercel**
1. In your Vercel project: **Settings → Domains → Add**.
2. Type `turnerswordisan.com` and submit.
3. Vercel will show you DNS records to add. You'll typically get:
   - An **A record**: `@` → `76.76.21.21` (Vercel will show the exact IP)
   - A **CNAME record**: `www` → `cname.vercel-dns.com` (Vercel will show the exact target)
   Keep this Vercel tab open — you'll copy these values in Step 2.

**Step 2 — Add those records in Squarespace**
1. Log into Squarespace.
2. Go to **Settings → Domains** (or click the domain directly from your account dashboard).
3. Click `turnerswordisan.com`, then find **DNS Settings** (sometimes labeled **Advanced Settings** or **Custom Records**).
4. **Important:** Squarespace adds its own default records that can conflict. Before adding Vercel's records, look for any existing **A records pointing to Squarespace IPs** or a **CNAME on `www` pointing to Squarespace** — you may need to delete those first so they don't fight with Vercel's. (Leave MX/email records and the Google verification record alone if present.)
5. Add a **Custom Record** for each value Vercel gave you:
   - Type `A`, Host `@`, Value = the IP from Vercel
   - Type `CNAME`, Host `www`, Value = the target from Vercel
6. Save.

**Step 3 — Wait and verify**
1. Back in Vercel, the domain will show "Invalid Configuration" until the records propagate. This takes anywhere from a few minutes to a few hours.
2. Once Vercel detects the records, it auto-issues an HTTPS certificate. The domain flips to "Valid."
3. Visit `https://turnerswordisan.com` — you're live.

> **If Squarespace's interface is confusing:** their DNS panel layout changes periodically. Look for anything that lets you add a "custom record" or "DNS record." If you get stuck, screenshot the DNS page and ask for help identifying the right fields.

> **Note on Squarespace quirks:** Squarespace strongly nudges you to use *their* site builder and may show warnings about "pointing your domain away." That's expected — you're intentionally using the domain with an external host (Vercel). Adding the A and CNAME records is the supported way to do this; you don't need to cancel anything or transfer the domain.

---

## File map

```
wordisan/
├─ build.js                  # generates the site — run with `npm run build`
├─ package.json
├─ vercel.json               # deploy config
├─ content/
│  ├─ seo-posts.json         # edit SEO posts here
│  └─ brand-voice/
│     ├─ 7day-kitchens.html      # annotated post (opens reader)
│     ├─ bunn-sons.html          # annotated post (opens reader)
│     └─ trustlineage-webcopy.html  # web copy card (links out, type: webcopy)
└─ public/                   # the generated site (don't edit index.html by hand)
   ├─ index.html             # ← regenerated every build
   ├─ styles.css             # all styling / colors live here
   └─ images/
```

> **Keep this folder structure intact.** The build script looks for files in these exact locations. Don't move files out of their subfolders or flatten everything into one directory — open the whole `wordisan-portfolio` folder in your editor and leave the structure as-is.

## Changing colors

All colors are CSS variables at the top of `public/styles.css`:

```css
--royal: #1E3FAE;   /* royal blue */
--gold:  #C9A227;   /* gold */
--paper: #FAF8F3;   /* card background (dark off-white) */
```

Change those and rebuild.
