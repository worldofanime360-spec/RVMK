import { PortfolioSiteData } from '../types/portfolio';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function generateStandaloneHtml(data: PortfolioSiteData): string {
  const waDigits = data.brand.whatsappNumber.replace(/[^\d]/g, '');
  const defaultWaHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    data.brand.whatsappDefaultGreeting
  )}`;
  const telHref = `tel:${data.brand.phoneHref}`;

  const categoryMap: Record<string, string> = {};
  data.work.categories.forEach((c) => {
    categoryMap[c.id] = c.label;
  });

  const ldJson = {
    '@context': 'https://schema.org',
    '@type': 'EventPlanner',
    name: data.brand.name,
    description: data.contact.businessDetailsLine,
    telephone: data.brand.phoneHref,
    image: data.hero.imageSrc,
    areaServed: data.areas.places,
  };

  const heroChipsHtml = data.hero.eventChips
    .map(
      (chip) =>
        `        <a class="chip" data-event="${escapeHtml(
          chip.id
        )}" href="https://wa.me/${waDigits}" target="_blank" rel="noopener">${escapeHtml(
          chip.label
        )}</a>`
    )
    .join('\n');

  const filterButtonsHtml = data.work.categories
    .map(
      (cat) =>
        `        <button class="chip" type="button" data-filter="${escapeHtml(
          cat.id
        )}" aria-pressed="false">${escapeHtml(cat.label)}</button>`
    )
    .join('\n');

  const stagesHtml = data.work.stages
    .map((stage) => {
      const dims =
        stage.width && stage.height
          ? ` width="${stage.width}" height="${stage.height}"`
          : '';
      return `      <button class="tile" type="button" data-style="${escapeHtml(
        stage.style
      )}"><img src="${escapeHtml(stage.src)}" alt="${escapeHtml(
        stage.alt
      )}"${dims} loading="lazy"></button>`;
    })
    .join('\n');

  const servicesHtml = data.services.items
    .map(
      (svc) =>
        `      <article class="svc"><h3>${escapeHtml(
          svc.title
        )}</h3><p>${escapeHtml(svc.description)}</p></article>`
    )
    .join('\n');

  const processHtml = data.process.steps
    .map(
      (step) =>
        `      <li><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(
          step.description
        )}</p></li>`
    )
    .join('\n');

  const placesHtml = data.areas.places
    .map((place) => `<li>${escapeHtml(place)}</li>`)
    .join('');

  const areaOptionsHtml = [
    ...data.areas.places,
    'Other',
  ]
    .map((place) => `<option>${escapeHtml(place)}</option>`)
    .join('');

  const eventOptionsHtml = data.hero.eventChips
    .map((chip) => `<option>${escapeHtml(chip.label)}</option>`)
    .join('');

  const faqHtml = data.faq.items
    .map(
      (item) =>
        `      <details><summary>${escapeHtml(
          item.question
        )}</summary><p>${escapeHtml(item.answer)}</p></details>`
    )
    .join('\n');

  const kindsObj: Record<string, string> = {};
  data.hero.eventChips.forEach((c) => {
    kindsObj[c.id] = c.messageSubject;
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(data.seo.title)}</title>
<meta name="description" content="${escapeHtml(data.seo.description)}">
<meta name="theme-color" content="${escapeHtml(data.theme.wine)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(data.seo.title)}">
<meta property="og:description" content="${escapeHtml(data.seo.description)}">
<meta property="og:image" content="${escapeHtml(data.hero.imageSrc)}">
<link rel="icon" href="${escapeHtml(data.brand.logoSrc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">
${escapeJsonLd(ldJson)}
</script>
<style>
:root{--ivory:${escapeHtml(data.theme.ivory)};--sand:${escapeHtml(
    data.theme.sand
  )};--wine:${escapeHtml(data.theme.wine)};--night:${escapeHtml(
    data.theme.night
  )};--gold:${escapeHtml(data.theme.gold)};--brass:${escapeHtml(
    data.theme.brass
  )};--ink:${escapeHtml(data.theme.ink)};--muted:${escapeHtml(
    data.theme.muted
  )};--line:${escapeHtml(data.theme.line)};--wa:${escapeHtml(
    data.theme.whatsapp
  )};--serif:'Fraunces',Georgia,'Times New Roman',serif;--sans:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Arial,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:78px}
body{margin:0;font:17px/1.65 var(--sans);color:var(--ink);background:var(--ivory);-webkit-font-smoothing:antialiased}
img{max-width:100%}
a{color:inherit;text-decoration:none}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.1;margin:0}
h2{font-size:clamp(30px,3.6vw,44px);letter-spacing:-.01em}
h3{font-size:22px}
p{margin:0}
:focus-visible{outline:3px solid var(--brass);outline-offset:3px}
.hero :focus-visible,.work :focus-visible,.lb :focus-visible,.foot :focus-visible{outline-color:var(--gold)}
.skip{position:absolute;left:-999px;top:8px;background:#fff;padding:10px 14px;z-index:200}
.skip:focus{left:8px}
.ic{width:20px;height:20px;fill:currentColor;flex:none}
.wrap{max-width:1180px;margin:0 auto}
.sec{padding:84px 6%}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 22px;border-radius:10px;font:600 15px var(--sans);border:1.5px solid transparent;cursor:pointer;text-align:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 8px 20px -8px rgba(18,8,12,.35);transition:transform .2s cubic-bezier(.16,1,.3,1),box-shadow .2s cubic-bezier(.16,1,.3,1),opacity .18s ease,border-color .18s ease}
.btn:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.44),0 12px 26px -8px rgba(18,8,12,.42)}
.btn.sm{padding:10px 16px;font-size:14px}
.btn.gold{background:var(--gold);color:#2a0f18}.btn.gold:hover{opacity:.95}
.btn.line{border-color:rgba(255,255,255,.2);background:rgba(255,255,255,.07);backdrop-filter:blur(14px);color:#fff}.btn.line:hover{border-color:rgba(255,255,255,.45)}
.btn.wa{background:var(--wa);color:#fff}.btn.wa:hover{opacity:.95}
.btn.dark{background:var(--wine);color:#fff}.btn.dark:hover{opacity:.95}
.bar{position:sticky;top:0;z-index:50;background:rgba(250,246,239,.82);backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);border-bottom:1px solid var(--line);box-shadow:inset 0 -1px 0 rgba(255,255,255,.6),0 8px 30px -18px rgba(36,12,21,.12)}
.bar-in{max-width:1240px;margin:0 auto;height:72px;padding:0 6%;display:flex;align-items:center;gap:24px}
.brand{display:flex;align-items:center}
.brand img{display:block;height:48px;width:auto;max-width:150px;object-fit:contain}
.links{display:flex;gap:26px;margin-left:auto;font-size:15px;font-weight:500}
.links a{padding:8px 0;border-bottom:2px solid transparent;transition:border-color .2s ease}
.links a:hover,.links a.on{border-color:var(--brass)}
.bar-act{display:flex;gap:10px;align-items:center}
.menu{display:none;width:44px;height:44px;border:1px solid var(--line);background:#fff;border-radius:8px;cursor:pointer;color:var(--ink);font-size:20px}
.hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);background:var(--wine);color:#fff}
.hero-text{position:relative;z-index:2;padding:72px 6% 64px 8%;align-self:center;max-width:640px}
.hero h1{font-size:clamp(38px,5vw,64px);letter-spacing:-.015em;text-wrap:balance}
.lead{margin-top:20px;font-size:18px;color:#eadfd6;max-width:50ch}
.cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.ask{margin-top:36px;padding-top:24px;border-top:1px solid #ffffff2b}
.ask p{font-size:15px;color:#d9c9bd;margin-bottom:12px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{display:inline-block;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);backdrop-filter:blur(12px);color:#f4ece0;padding:9px 16px;border-radius:10px;font:500 14px var(--sans);cursor:pointer;transition:transform .2s cubic-bezier(.16,1,.3,1),border-color .18s,background .18s}
.chip:hover{transform:translateY(-1px);border-color:var(--gold)}
.chip[aria-pressed="true"]{background:var(--gold);border-color:var(--gold);color:#2a0f18}
.hero-img{position:relative;min-height:600px;background:var(--night)}
.hero-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.work{background:var(--night);color:#f4ece0}
.work h2{color:#fff}
.work-head{display:flex;justify-content:space-between;align-items:flex-end;gap:28px;flex-wrap:wrap}
.sub{margin-top:12px;max-width:52ch;color:#cdbfb0}
.filters{display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:12px;background:rgba(255,255,255,.06);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.12)}
.filters .chip{border:0;background:transparent}
.filters .chip[aria-pressed="true"]{background:var(--gold);color:#2a0f18}
.count{font-size:14px;color:#b9a99b;margin:24px 0 14px}
.masonry{columns:3;column-gap:14px}
.tile{display:block;position:relative;width:100%;margin:0 0 14px;padding:0;border:1px solid rgba(255,255,255,.1);border-radius:12px;overflow:hidden;background:#3a1a25;cursor:zoom-in;break-inside:avoid;box-shadow:0 14px 32px -16px rgba(0,0,0,.65);transition:transform .3s cubic-bezier(.16,1,.3,1)}
.tile:hover{transform:translateY(-2px)}
.tile[hidden]{display:none}
.tile img{display:block;width:100%;height:auto;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.tile:hover img{transform:scale(1.035)}
.tile img:not([width]){aspect-ratio:auto 3/2}
.tile .tag{position:absolute;left:12px;bottom:12px;background:rgba(22,8,12,.84);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:#f4ece0;font-size:12.5px;padding:5px 11px;border-radius:8px;opacity:0;transition:opacity .2s ease}
.tile:hover .tag,.tile:focus-visible .tag{opacity:1}
@media(hover:none){.tile .tag{opacity:1}}
.services .wrap{display:grid;grid-template-columns:5fr 7fr;gap:64px;align-items:start}
.services .intro{margin-top:18px;color:var(--muted);max-width:44ch}
.svc{border-top:1px solid var(--line);padding:24px 0}
.svc:last-child{border-bottom:1px solid var(--line)}
.svc h3{margin-bottom:6px}
.svc p{color:var(--muted);max-width:58ch}
.process{background:var(--sand)}
.steps{list-style:none;counter-reset:s;padding:0;margin:36px 0 0;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.steps li{counter-increment:s;background:rgba(255,255,255,.72);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.85);border-radius:14px;padding:24px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 14px 36px -18px rgba(36,12,21,.14);transition:transform .2s cubic-bezier(.16,1,.3,1)}
.steps li:hover{transform:translateY(-2px)}
.steps li::before{content:counter(s);display:block;font:600 30px/1 var(--serif);color:var(--brass);margin-bottom:10px}
.steps h3{font-size:21px;margin-bottom:6px}
.steps p{color:var(--muted);font-size:16px}
.places{list-style:none;display:flex;flex-wrap:wrap;gap:12px;padding:0;margin:26px 0 22px}
.places li{background:rgba(255,255,255,.74);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.85);padding:10px 18px;border-radius:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 24px -16px rgba(36,12,21,.14);transition:transform .2s cubic-bezier(.16,1,.3,1)}
.places li:hover{transform:translateY(-2px)}
.note{color:var(--muted)}
.faq-sec{background:var(--sand)}
.faq{max-width:780px;margin-top:30px}
.faq details{border-bottom:1px solid #d9ccb9}
.faq details:first-child{border-top:1px solid #d9ccb9}
.faq summary{cursor:pointer;padding:20px 0;font:600 20px/1.3 var(--serif);list-style:none;display:flex;justify-content:space-between;gap:16px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:'+';color:var(--brass);font-size:26px;line-height:1}
.faq details[open] summary::after{content:'–'}
.faq p{color:var(--muted);padding:0 0 22px;max-width:62ch}
.two{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:start}
.contact .lead{color:var(--muted)}
.cta-col{display:flex;flex-wrap:wrap;gap:12px;margin:26px 0}
.small{font-size:15px;color:var(--muted)}
.form{background:rgba(255,255,255,.76);backdrop-filter:blur(18px) saturate(160%);border:1px solid rgba(255,255,255,.9);border-radius:16px;padding:32px;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 18px 44px -20px rgba(36,12,21,.16)}
.form h3{margin-bottom:6px}
.form label{display:block;font:600 14px var(--sans);margin:16px 0 6px}
.form input,.form textarea,.form select{width:100%;padding:13px;border:1px solid #d6cbbb;border-radius:8px;background:#fff;font:16px var(--sans);color:var(--ink)}
.form textarea{min-height:100px;resize:vertical}
.form .btn{width:100%;margin-top:22px}
.hint{font-size:14px;color:var(--muted);margin-top:14px}
.foot{background:var(--night);color:#e6dacd;padding:48px 6% 40px}
.foot-in{display:flex;justify-content:space-between;gap:28px;flex-wrap:wrap}
.foot-name{font:600 22px var(--serif);color:#fff}
.foot p{color:#b9a99b;margin-top:6px}
.foot-links{display:flex;flex-wrap:wrap;gap:8px 24px;font-size:15px;align-content:flex-start}
.foot-links a:hover{color:var(--gold)}
.copy{width:100%;font-size:14px;border-top:1px solid #ffffff1f;padding-top:22px;margin-top:8px}
.dock{display:none}
.fab{position:fixed;right:20px;bottom:20px;z-index:60;box-shadow:0 12px 28px rgba(0,0,0,.28)}
.lb{position:fixed;inset:0;z-index:100;background:rgba(18,9,13,.86);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);display:flex;align-items:center;justify-content:center;padding:60px 16px 20px}
.lb[hidden]{display:none}
.lb-stage{margin:0;max-width:min(1100px,100%);text-align:center;color:#f4ece0}
.lb-stage img{display:block;margin:0 auto;max-width:100%;max-height:66vh;object-fit:contain;border-radius:12px;border:1px solid rgba(255,255,255,.15);box-shadow:0 24px 48px -18px rgba(0,0,0,.7)}
.lb-stage figcaption{margin:14px 0 16px;font-size:15px}
.lb-stage small{display:block;color:#b9a99b;margin-top:4px}
.lb-x{position:absolute;width:48px;height:48px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:28px;line-height:1;cursor:pointer}
.lb-x:hover{background:rgba(255,255,255,.26)}
.lb-close{top:12px;right:12px}
.lb-prev{left:10px;top:50%;transform:translateY(-50%)}
.lb-next{right:10px;top:50%;transform:translateY(-50%)}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
@media(max-width:960px){
  .menu{display:block}
  .links{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;gap:0;margin:0;background:var(--ivory);border-bottom:1px solid var(--line);padding:6px 6% 14px}
  .links.open{display:flex}
  .links a{padding:14px 0;border-bottom:1px solid var(--line)}
  .bar-act{margin-left:auto}
  .steps{grid-template-columns:1fr 1fr}
  .services .wrap,.two{grid-template-columns:1fr;gap:36px}
}
@media(max-width:760px){
  body{padding-bottom:76px}
  .sec{padding:60px 6%}
  .bar-act .btn{display:none}
  .hero{grid-template-columns:1fr}
  .hero-img{order:-1;min-height:0;height:62vw;max-height:340px}
  .hero-text{padding:36px 6% 44px;max-width:none}
  .masonry{columns:2;column-gap:10px}
  .tile{margin-bottom:10px}
  .steps{grid-template-columns:1fr}
  .form{padding:22px}
  .fab{display:none}
  .dock{display:grid;position:fixed;left:0;right:0;bottom:0;z-index:60;grid-template-columns:1fr 1.4fr 1fr;gap:8px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line)}
  .dock .btn{padding:12px 8px}
  .lb-stage img{max-height:56vh}
  .lb-x{width:42px;height:42px}
}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-call" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></symbol>
</svg>
<a class="skip" href="#main">Skip to content</a>

<header class="bar">
  <div class="bar-in">
    <a class="brand" href="#home" aria-label="${escapeHtml(
      data.brand.name
    )} home"><img src="${escapeHtml(
    data.brand.logoSrc
  )}" alt="${escapeHtml(
    data.brand.name
  )} logo" onerror="this.replaceWith(Object.assign(document.createElement('strong'),{textContent:'${escapeHtml(
    data.brand.shortWordmark
  )}',style:'font:600 26px Georgia;letter-spacing:3px;color:${escapeHtml(
    data.theme.brass
  )}'}))"></a>
    <nav class="links" id="links" aria-label="Main">
      <a href="#work">Our work</a><a href="#services">Services</a><a href="#process">How it works</a><a href="#areas">Areas</a><a href="#faq">FAQ</a><a href="#contact">Contact</a>
    </nav>
    <div class="bar-act">
      <a class="btn wa sm" href="${defaultWaHref}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>WhatsApp</a>
      <button class="menu" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="links">☰</button>
    </div>
  </div>
</header>

<main id="main">
<section class="hero" id="home">
  <div class="hero-text">
    <h1>${escapeHtml(data.hero.headline)}</h1>
    <p class="lead">${escapeHtml(data.hero.lead)}</p>
    <div class="cta-row">
      <a class="btn gold" href="#work">${escapeHtml(
        data.hero.primaryCtaLabel
      )}</a>
      <a class="btn line" href="${telHref}"><svg class="ic" aria-hidden="true"><use href="#i-call"/></svg>${escapeHtml(
    data.hero.secondaryCtaLabel
  )}</a>
    </div>
    <div class="ask">
      <p>${escapeHtml(data.hero.quickChatLabel)}</p>
      <div class="chips">
${heroChipsHtml}
      </div>
    </div>
  </div>
  <div class="hero-img"><img src="${escapeHtml(
    data.hero.imageSrc
  )}" alt="${escapeHtml(
    data.hero.imageAlt
  )}" onerror="this.style.display='none'"></div>
</section>

<section class="sec work" id="work">
  <div class="wrap">
    <div class="work-head">
      <div>
        <h2>${escapeHtml(data.work.heading)}</h2>
        <p class="sub">${escapeHtml(data.work.subheading)}</p>
      </div>
      <div class="filters" role="group" aria-label="Filter photos by colour">
        <button class="chip" type="button" data-filter="all" aria-pressed="true">All</button>
${filterButtonsHtml}
      </div>
    </div>
    <p class="count" id="count" aria-live="polite"></p>
    <div class="masonry" id="grid">
${stagesHtml}
    </div>
  </div>
</section>

<section class="sec services" id="services">
  <div class="wrap">
    <div>
      <h2>${escapeHtml(data.services.heading)}</h2>
      <p class="intro">${escapeHtml(data.services.intro)}</p>
    </div>
    <div>
${servicesHtml}
    </div>
  </div>
</section>

<section class="sec process" id="process">
  <div class="wrap">
    <h2>${escapeHtml(data.process.heading)}</h2>
    <ol class="steps">
${processHtml}
    </ol>
  </div>
</section>

<section class="sec" id="areas">
  <div class="wrap">
    <h2>${escapeHtml(data.areas.heading)}</h2>
    <ul class="places">${placesHtml}</ul>
    <p class="note">${escapeHtml(data.areas.note)}</p>
  </div>
</section>

<section class="sec faq-sec" id="faq">
  <div class="wrap">
    <h2>${escapeHtml(data.faq.heading)}</h2>
    <div class="faq">
${faqHtml}
    </div>
  </div>
</section>

<section class="sec contact" id="contact">
  <div class="wrap two">
    <div>
      <h2>${escapeHtml(data.contact.heading)}</h2>
      <p class="lead">${escapeHtml(data.contact.lead)}</p>
      <div class="cta-col">
        <a class="btn wa" href="${defaultWaHref}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>${escapeHtml(
    data.contact.whatsappButtonLabel
  )}</a>
        <a class="btn dark" href="${telHref}"><svg class="ic" aria-hidden="true"><use href="#i-call"/></svg>${escapeHtml(
    data.contact.callButtonLabel
  )}</a>
      </div>
      <p class="small"><strong>${escapeHtml(
        data.brand.name
      )}</strong><br>${escapeHtml(
    data.contact.businessDetailsLine
  )}<br>${escapeHtml(data.areas.places.join(', '))}</p>
    </div>
    <form class="form" id="enquiry">
      <h3>${escapeHtml(data.contact.formTitle)}</h3>
      <label for="name">Your name</label><input id="name" name="name" required autocomplete="name" placeholder="Enter your name">
      <label for="phone">Phone or WhatsApp number</label><input id="phone" name="phone" type="tel" inputmode="tel" required autocomplete="tel" placeholder="Your contact number">
      <label for="event">Event type</label>
      <select id="event" name="event">${eventOptionsHtml}</select>
      <label for="place">Event town</label>
      <select id="place" name="place">${areaOptionsHtml}</select>
      <label for="date">Event date</label><input id="date" name="date" type="date">
      <label for="message">Venue, theme and other details</label>
      <textarea id="message" name="message" placeholder="Venue name, colours you like, anything else..."></textarea>
      <button class="btn wa" type="submit"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>${escapeHtml(
        data.contact.submitButtonLabel
      )}</button>
      <p class="hint">${escapeHtml(data.contact.formHint)}</p>
    </form>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <div><div class="foot-name">${escapeHtml(
      data.brand.name
    )}</div><p>${escapeHtml(data.brand.tagline)}</p></div>
    <nav class="foot-links" aria-label="Footer"><a href="#work">Our work</a><a href="#services">Services</a><a href="#areas">Areas</a><a href="#faq">FAQ</a><a href="#contact">Contact</a><a href="${telHref}">${escapeHtml(
    data.brand.phoneDisplay
  )}</a></nav>
    <p class="copy">© <span id="year"></span> ${escapeHtml(
      data.footer.copyrightHolder
    )}. All rights reserved.</p>
  </div>
</footer>

<a class="btn wa fab" href="${defaultWaHref}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>WhatsApp us</a>

<div class="dock" aria-label="Quick contact">
  <a class="btn dark sm" href="${telHref}"><svg class="ic" aria-hidden="true"><use href="#i-call"/></svg>Call</a>
  <a class="btn wa sm" href="${defaultWaHref}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>WhatsApp</a>
  <a class="btn gold sm" href="#contact">Enquiry form</a>
</div>

<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
  <button class="lb-x lb-close" type="button" aria-label="Close">×</button>
  <button class="lb-x lb-prev" type="button" aria-label="Previous photo">‹</button>
  <button class="lb-x lb-next" type="button" aria-label="Next photo">›</button>
  <figure class="lb-stage">
    <img id="lbImg" alt="">
    <figcaption><span id="lbCap"></span><small id="lbCount"></small></figcaption>
    <a class="btn wa" id="lbWa" href="https://wa.me/${waDigits}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>Ask about this design</a>
  </figure>
</div>

<script>
(function(){
  var WA=${JSON.stringify(waDigits)},BRAND=${JSON.stringify(data.brand.name)};
  function wa(t){return 'https://wa.me/'+WA+(t?'?text='+encodeURIComponent(t):'')}
  document.getElementById('year').textContent=new Date().getFullYear();

  var links=document.getElementById('links'),mb=document.getElementById('menuBtn');
  function closeMenu(){links.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='☰'}
  mb.addEventListener('click',function(){var o=links.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'✕':'☰'});
  links.addEventListener('click',function(e){if(e.target.tagName==='A')closeMenu()});

  var secs=document.querySelectorAll('main section[id]'),ln=document.querySelectorAll('.links a');
  window.addEventListener('scroll',function(){
    var y=window.scrollY+130,cur='';
    secs.forEach(function(s){if(s.offsetTop<=y)cur=s.id});
    ln.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+cur)});
  },{passive:true});

  var kinds=${escapeJsonLd(kindsObj)};
  document.querySelectorAll('[data-event]').forEach(function(a){
    a.href=wa('Hello '+BRAND+', I am planning '+(kinds[a.dataset.event]||'an event')+' and would like to discuss stage decoration.');
  });

  var labels=${escapeJsonLd(categoryMap)};
  var tiles=[].slice.call(document.querySelectorAll('.tile')),chips=[].slice.call(document.querySelectorAll('[data-filter]')),count=document.getElementById('count'),current='all';
  function visible(){return tiles.filter(function(t){return !t.hidden})}
  function apply(){
    tiles.forEach(function(t){t.hidden=t.dataset.broken==='1'||(current!=='all'&&t.dataset.style!==current)});
    var n=visible().length;
    count.textContent=n+(n===1?' stage':' stages')+(current==='all'?'':' in '+(labels[current]||current).toLowerCase());
  }
  tiles.forEach(function(t){
    var s=document.createElement('span');s.className='tag';s.textContent=labels[t.dataset.style]||'';t.appendChild(s);
    var im=t.querySelector('img');
    function broken(){t.dataset.broken='1';apply()}
    im.addEventListener('error',broken);
    if(im.complete&&im.naturalWidth===0&&im.getAttribute('src'))broken();
  });
  chips.forEach(function(c){c.addEventListener('click',function(){
    current=c.dataset.filter;
    chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});
    apply();
  })});
  apply();

  var lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg'),lbCap=document.getElementById('lbCap'),lbCount=document.getElementById('lbCount'),lbWa=document.getElementById('lbWa'),idx=0,last=null;
  function show(i){
    var list=visible();if(!list.length)return;
    idx=(i+list.length)%list.length;
    var im=list[idx].querySelector('img');
    lbImg.src=im.currentSrc||im.src;lbImg.alt=im.alt;lbCap.textContent=im.alt;
    lbCount.textContent=(idx+1)+' of '+list.length;
    lbWa.href=wa('Hello '+BRAND+', I like this stage design: '+im.alt+'. I would like to discuss it for my event.');
  }
  function openLb(t){last=document.activeElement;show(visible().indexOf(t));lb.hidden=false;document.body.style.overflow='hidden';lb.querySelector('.lb-close').focus()}
  function closeLb(){lb.hidden=true;document.body.style.overflow='';if(last)last.focus()}
  document.getElementById('grid').addEventListener('click',function(e){var t=e.target.closest('.tile');if(t)openLb(t)});
  lb.querySelector('.lb-close').addEventListener('click',closeLb);
  lb.querySelector('.lb-prev').addEventListener('click',function(){show(idx-1)});
  lb.querySelector('.lb-next').addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  document.addEventListener('keydown',function(e){
    if(lb.hidden)return;
    if(e.key==='Escape')closeLb();
    if(e.key==='ArrowLeft')show(idx-1);
    if(e.key==='ArrowRight')show(idx+1);
    if(e.key==='Tab'){
      var f=lb.querySelectorAll('button,a[href]'),first=f[0],end=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}
      else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
    }
  });
  var sx=null;
  lb.addEventListener('touchstart',function(e){sx=e.changedTouches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){
    if(sx===null)return;
    var dx=e.changedTouches[0].clientX-sx;sx=null;
    if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));
  },{passive:true});

  var d=document.getElementById('date');d.min=new Date().toISOString().split('T')[0];
  document.getElementById('enquiry').addEventListener('submit',function(e){
    e.preventDefault();
    var f=new FormData(this);
    var body=['Hello '+BRAND+', I would like to enquire about event decoration.','Name: '+f.get('name'),'Phone: '+f.get('phone'),'Event: '+f.get('event'),'Town: '+f.get('place'),'Date: '+(f.get('date')||'Not decided yet'),'Details: '+(f.get('message')||'-')].join('\\n');
    window.open(wa(body),'_blank','noopener');
  });
})();
</script>
</body>
</html>
`;
}
