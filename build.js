#!/usr/bin/env node
/**
 * build.js — generates public/index.html from the /content folder.
 *
 * To add a brand-voice post:   drop an .html file in content/brand-voice/
 * To add/edit SEO posts:       edit content/seo-posts.json
 * Then run:                    npm run build
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const BV_DIR = path.join(ROOT, 'content', 'brand-voice');
const SEO_FILE = path.join(ROOT, 'content', 'seo-posts.json');
const OUT = path.join(ROOT, 'public', 'index.html');

// ---- your details (edit these) ----
const SITE = {
  name: 'Turner Wordisan',
  role: 'Brand Voice & SEO Copywriter',
  tagline: 'Content Creation That Meets Client Goals',
  email: 'arringtonturner@gmail.com',
  linkedin: 'https://www.linkedin.com/in/robert-arrington-451a6b94/',
};

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// ---- parse a brand-voice html file ----
function parseBV(file) {
  const raw = fs.readFileSync(path.join(BV_DIR, file), 'utf8');
  const metaMatch = raw.match(/<!--\s*META([\s\S]*?)END META\s*-->/);
  if (!metaMatch) throw new Error(`No META block in ${file}`);
  const block = metaMatch[1];

  const get = key => {
    const m = block.match(new RegExp(`^\\s*${key}:\\s*(.*)$`, 'm'));
    return m ? m[1].trim() : '';
  };
  // parse traits (list under "traits:")
  const traits = [];
  const tBlock = block.split(/^\s*traits:\s*$/m)[1] || '';
  const tLines = tBlock.split('\n');
  let cur = null;
  for (const line of tLines) {
    const tt = line.match(/^\s*-\s*title:\s*(.*)$/);
    const tb = line.match(/^\s*body:\s*(.*)$/);
    if (tt) { cur = { title: tt[1].trim(), body: '' }; traits.push(cur); }
    else if (tb && cur) { cur.body = tb[1].trim(); }
  }

  const body = raw.slice(metaMatch.index + metaMatch[0].length).trim();

  // collect annotations in document order from <mark data-note="...">
  const notes = [];
  const markRe = /<mark data-note="([^"]*)">([\s\S]*?)<\/mark>/g;
  let mm, idx = 0;
  const bodyWithIds = body.replace(markRe, (full, note, text) => {
    const id = `mk-${idx++}`;
    notes.push({ id, note });
    return `<mark id="${id}" data-note="${esc(note)}">${text}</mark>`;
  });

  return {
    slug: file.replace(/\.html$/, ''),
    type: get('type') || 'annotated',   // 'annotated' (opens reader) or 'webcopy' (links out)
    brand: get('brand'),
    oneLine: get('oneLine'),
    image: get('image'),
    liveUrl: get('liveUrl'),
    externalUrl: get('externalUrl'),     // for webcopy cards
    label: get('label'),                 // tag shown on card, e.g. "Web Copy"
    sourceNote: get('sourceNote'),       // e.g. "Project managed by Melissa Glass"
    traits,
    body: bodyWithIds,
    notes,
  };
}

const bvFiles = fs.existsSync(BV_DIR)
  ? fs.readdirSync(BV_DIR).filter(f => f.endsWith('.html')).sort()
  : [];
const posts = bvFiles.map(parseBV);
const seo = JSON.parse(fs.readFileSync(SEO_FILE, 'utf8'));

// ---- render brand-voice cards ----
const bvCards = posts.map(p => {
  if (p.type === 'webcopy') {
    return `
      <a class="bv-card bv-webcopy" href="${esc(p.externalUrl)}" target="_blank" rel="noopener" aria-label="Visit ${esc(p.brand)} (opens live site)">
        <div class="thumb thumb-block">${esc(p.brand).split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
        <div class="bv-body">
          <div class="brand">${esc(p.brand)} <span class="bv-tag">${esc(p.label || 'Web Copy')}</span></div>
          <div class="one-line">${esc(p.oneLine)}</div>
          ${p.sourceNote ? `<div class="bv-source">${esc(p.sourceNote)}</div>` : ''}
        </div>
        <div class="open-cue">Visit site
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17 17 7M9 7h8v8"/></svg>
        </div>
      </a>`;
  }
  return `
      <article class="bv-card" data-slug="${p.slug}" role="button" tabindex="0" aria-label="Open ${esc(p.brand)} writing sample">
        <img class="thumb" src="${esc(p.image)}" alt="${esc(p.brand)} featured image">
        <div class="bv-body">
          <div class="brand">${esc(p.brand)}</div>
          <div class="one-line">${esc(p.oneLine)}</div>
          <div class="traits">${p.traits.map(t => `<span>${esc(t.title)}</span>`).join('')}</div>
        </div>
        <div class="open-cue">Read sample
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17 17 7M9 7h8v8"/></svg>
        </div>
      </article>`;
}).join('');

// ---- render SEO tiles ----
const seoTiles = seo.map(s => {
  const hasStats = s.clicks && s.impressions;
  const clientLine = s.location
    ? `${esc(s.client)} &middot; <span class="seo-loc">${esc(s.location)}</span>`
    : esc(s.client);
  const statsBlock = hasStats ? `
        <div class="seo-stats">
          <div class="stat"><span class="num">${esc(s.clicks)}</span><span class="lbl">Clicks</span></div>
          <div class="stat"><span class="num">${esc(s.impressions)}</span><span class="lbl">Impressions</span></div>
        </div>` : '';
  return `
      <a class="seo-tile${hasStats ? '' : ' no-stats'}" href="${esc(s.url)}" target="_blank" rel="noopener">
        <div class="seo-client">${clientLine}</div>
        <div class="seo-title">${esc(s.title)}</div>${statsBlock}
        <div class="seo-pub">${esc(s.published)}</div>
        <div class="seo-arrow">View live
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17 17 7M9 7h8v8"/></svg>
        </div>
      </a>`;
}).join('');

// ---- post data for the reader (embedded as JSON) ----
const readerData = {};
posts.filter(p => p.type !== 'webcopy').forEach(p => {
  readerData[p.slug] = {
    brand: p.brand, oneLine: p.oneLine, liveUrl: p.liveUrl,
    traits: p.traits, body: p.body, notes: p.notes,
  };
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SITE.name)} — ${esc(SITE.role)}</title>
<meta name="description" content="${esc(SITE.tagline)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>

<header class="hero">
  <div class="wrap">
    <div class="eyebrow">Portfolio · ${esc(SITE.role)}</div>
    <h1>Content Creation That <span class="ital">Meets Client Goals</span></h1>
    <div class="meta">
      <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
      <a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
    </div>
  </div>
</header>

<main class="wrap">

  <section class="section" id="brand-voice">
    <div class="section-head">
      <h2>Brand Voice Writing</h2>
      <span class="count">${posts.filter(p=>p.type!=='webcopy').length} annotated samples · ${posts.filter(p=>p.type==='webcopy').length} web copy</span>
    </div>
    <div class="bv-list">${bvCards}
    </div>
  </section>

  <div class="divider"></div>

  <section class="section" id="seo">
    <div class="section-head">
      <h2>SEO Writing</h2>
      <span class="count">${seo.length} ranking articles</span>
    </div>
    <div class="seo-grid">${seoTiles}
    </div>
  </section>

</main>

<footer class="foot">
  <div class="wrap" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:16px; width:100%;">
    <span class="foot-name">${esc(SITE.name)}</span>
    <span>
      <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
      &nbsp;·&nbsp;
      <a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
    </span>
  </div>
</footer>

<!-- Reader overlay -->
<div class="overlay" id="overlay" aria-hidden="true">
  <div class="reader" role="dialog" aria-modal="true">
    <div class="reader-top">
      <span class="rt-brand" id="rt-brand"></span>
      <a class="rt-live" id="rt-live" target="_blank" rel="noopener" style="display:none;">View live ↗</a>
      <span class="rt-spacer"></span>
      <button class="rt-close" id="rt-close" aria-label="Close">✕</button>
    </div>
    <div class="voice-banner">
      <div class="vb-label">Brand Voice Framework</div>
      <div class="vb-line" id="vb-line"></div>
      <div class="vb-traits" id="vb-traits"></div>
    </div>
    <div class="reader-body">
      <div class="doc" id="doc"></div>
      <aside class="rail" id="rail">
        <div class="rail-label">Voice in the writing</div>
      </aside>
    </div>
  </div>
</div>

<script>
const POSTS = ${JSON.stringify(readerData)};

const overlay = document.getElementById('overlay');
const docEl   = document.getElementById('doc');
const railEl  = document.getElementById('rail');

function openPost(slug){
  const p = POSTS[slug];
  if(!p) return;
  document.getElementById('rt-brand').textContent = p.brand;
  const live = document.getElementById('rt-live');
  if(p.liveUrl){ live.href = p.liveUrl; live.style.display=''; } else { live.style.display='none'; }
  document.getElementById('vb-line').textContent = p.oneLine;
  document.getElementById('vb-traits').innerHTML = p.traits.map((t,i)=>
    '<div class="vb-trait"><span class="vb-num">'+(i+1)+'</span><div><div class="vb-t-title">'+t.title+'</div><div class="vb-t-body">'+t.body+'</div></div></div>'
  ).join('');

  docEl.innerHTML = p.body;
  // build note cards
  railEl.querySelectorAll('.note-card').forEach(n=>n.remove());
  p.notes.forEach(n=>{
    const c = document.createElement('div');
    c.className = 'note-card';
    c.id = 'note-' + n.id;
    c.innerHTML = '<div class="nc-tag">Brand voice</div>' + n.note;
    railEl.appendChild(c);
  });

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';

  requestAnimationFrame(()=>{ positionNotes(slug); wireHover(slug); });
}

function positionNotes(slug){
  const p = POSTS[slug];
  const railTop = railEl.getBoundingClientRect().top;
  let lastBottom = 44; // start padding
  p.notes.forEach(n=>{
    const mark = document.getElementById(n.id);
    const card = document.getElementById('note-'+n.id);
    if(!mark || !card) return;
    const markTop = mark.getBoundingClientRect().top - railTop;
    let top = Math.max(markTop, lastBottom);
    card.style.top = top + 'px';
    lastBottom = top + card.offsetHeight + 12;
  });
}

function wireHover(slug){
  const p = POSTS[slug];
  p.notes.forEach(n=>{
    const mark = document.getElementById(n.id);
    const card = document.getElementById('note-'+n.id);
    if(!mark||!card) return;
    const on = ()=>{ mark.classList.add('active'); card.classList.add('active'); };
    const off= ()=>{ mark.classList.remove('active'); card.classList.remove('active'); };
    mark.addEventListener('mouseenter', on); mark.addEventListener('mouseleave', off);
    card.addEventListener('mouseenter', on); card.addEventListener('mouseleave', off);
    mark.addEventListener('click', ()=> card.scrollIntoView({behavior:'smooth', block:'center'}));
    card.addEventListener('click', ()=> mark.scrollIntoView({behavior:'smooth', block:'center'}));
  });
}

function closePost(){
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}

document.querySelectorAll('.bv-card').forEach(card=>{
  const slug = card.dataset.slug;
  card.addEventListener('click', ()=>openPost(slug));
  card.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openPost(slug);} });
});
document.getElementById('rt-close').addEventListener('click', closePost);
overlay.addEventListener('click', e=>{ if(e.target===overlay) closePost(); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closePost(); });

let rt;
window.addEventListener('resize', ()=>{
  if(!overlay.classList.contains('open')) return;
  clearTimeout(rt);
  rt = setTimeout(()=>{
    const slug = document.querySelector('.bv-card[data-active]')?.dataset.slug;
  }, 120);
});
// reposition notes when the reader itself scrolls (sticky header offsets)
document.querySelector('.overlay').addEventListener('scroll', ()=>{}, {passive:true});
</script>
</body>
</html>`;

fs.writeFileSync(OUT, html);
console.log(`✓ Built ${OUT}`);
console.log(`  ${posts.length} brand-voice post(s): ${posts.map(p=>p.slug).join(', ')}`);
console.log(`  ${seo.length} SEO post(s)`);
