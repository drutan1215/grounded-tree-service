// Static site generator for groundedtreeservices.com
// Usage: node src/build.mjs   ->  writes the deployable site to ./dist
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, services, towns, testimonials, work } from "./data.mjs";

const SRC = dirname(fileURLToPath(import.meta.url));
const DIST = join(SRC, "..", "dist");
const manifest = JSON.parse(readFileSync(join(SRC, "assets/img/manifest.json"), "utf8"));
const year = new Date().getFullYear();
const svc = Object.fromEntries(services.map((s) => [s.slug, s]));
const primary = services.filter((s) => s.primary);

// ---------------------------------------------------------------- helpers
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const svcUrl = (s) => `/services/${s.slug}/`;

// Default alt text per photo, used wherever a call doesn't pass its own.
// Describe only what the photo shows; don't add towns or claims it can't support.
const alts = {
  "canopy-lift": "Grounded Tree arborist pruning the canopy of a large mature tree from an aerial lift",
  "climber-tall-trunk": "Mark climbing a tall, dead tree trunk against a blue sky during a tree removal",
  "climber-spruce": "Grounded Tree climber roped in high in a mature spruce",
  "climber-spruce-rigging": "Arborist roped in to a tall spruce, sectioning it down above a residential back yard",
  "rigging-pine-removal": "Rigging a pine tree down in controlled sections beside a home",
  "aerial-lift-arrival": "Tracked aerial lift being driven onto a tree pruning job",
  "honeybee-trunk-section": "Hollow trunk section containing a honeybee colony, preserved for relocation",
  "honeybee-oak-cut": "Arborist in a white bee suit with a chainsaw at the base of an oak that holds a honeybee colony",
  "honeybee-trunk-truck": "Hollow oak trunk section holding a honeybee colony, loaded onto a truck by a grapple for relocation",
  "balled-trees": "Balled-and-burlapped young trees ready for planting",
  "backyard-removal": "Backyard tree removal in progress with a tracked chipper on a wide lawn",
  "mark-clarissa": "Mark and Clarissa of Grounded Tree Service in uniform",
  "mark-clarissa-helmets": "Mark and Clarissa of Grounded Tree Service in their safety helmets on a job",
  "first-removal": "Mark and Clarissa after their first tree removal job as Grounded Tree Service",
  "family-on-site": "The Grounded Tree family together on a job site",
  "tree-hug": "A child hugging the trunk of a mature tree",
};

function img(name, { alt = alts[name] ?? "", sizes = "100vw", cls = "", eager = false, pos = "" } = {}) {
  const m = manifest[name];
  if (!m) throw new Error(`Unknown image: ${name}`);
  const srcset = m.widths.map((w) => `/assets/img/${name}-${w}.webp ${w}w`).join(", ");
  const fallback = m.widths.find((w) => w >= 1200) ?? m.widths.at(-1);
  const style = [`background-color:${m.color}`, pos && `object-position:${pos}`].filter(Boolean).join(";");
  return `<img${cls ? ` class="${cls}"` : ""} src="/assets/img/${name}-${fallback}.webp" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${
    eager ? 'fetchpriority="high"' : 'loading="lazy"'
  } decoding="async" style="${style}">`;
}

const treeMark = (() => {
  const raw = readFileSync(join(SRC, "assets/brand/tree-mark.svg"), "utf8");
  const paths = raw.match(/<path[\s\S]*?\/>/g).map((p) => p.replace(/\s*class="[^"]*"/, "")).join("");
  return (cls = "mark") =>
    `<svg class="${cls}" viewBox="80 50 452 695" aria-hidden="true" focusable="false" fill="currentColor">${paths}</svg>`;
})();

// Full-color company logo, inlined so its parts can be recolored on dark backgrounds.
const logo = (() => {
  const raw = readFileSync(join(SRC, "assets/brand/logo-full-color.svg"), "utf8");
  const names = { "cls-1": "logo-green", "cls-2": "logo-yellow", "cls-3": "logo-brown", "cls-4": "logo-orange" };
  const paths = raw
    .match(/<path[\s\S]*?\/>/g)
    .map((p) => p.replace(/class="(cls-\d)"/, (_, c) => `class="${names[c]}"`))
    .join("");
  return (cls = "logo") =>
    `<svg class="${cls}" viewBox="26 52 740 442" role="img" aria-hidden="true" focusable="false">${paths}</svg>`;
})();

const arrow = `<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
const phoneIcon = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.5 5.6a2 2 0 0 1 2.1-2.1Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

const estimateBtn = (label = "Request a Free Estimate", cls = "btn btn--primary") =>
  `<a class="${cls}" href="${site.jobber}" target="_blank" rel="noopener" data-estimate>${label}${arrow}<span class="sr-only"> (opens our secure scheduling portal in a new tab)</span></a>`;

// ---------------------------------------------------------------- schema
const business = {
  "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
  "@id": `${site.url}/#business`,
  name: site.name,
  legalName: site.legalName,
  url: site.url + "/",
  telephone: "+1-330-704-1610",
  email: site.email,
  image: `${site.url}/assets/img/canopy-lift-1200.webp`,
  logo: `${site.url}/assets/brand/logo-full-color.png`,
  description:
    "Family-owned, fully insured tree care for homes and commercial properties across Stark County, Ohio: tree pruning, tree removal, tree planting and honeybee tree removal.",
  areaServed: [
    { "@type": "AdministrativeArea", name: "Stark County, Ohio" },
    ...towns.map((t) => ({ "@type": "City", name: `${t.name.replace(" Township", "")}, OH` })),
  ],
  address: { "@type": "PostalAddress", addressRegion: "OH", addressCountry: "US" },
  sameAs: [site.facebook, site.googleBusiness],
  hasMap: site.googleBusiness,
  priceRange: "Free estimates",
};

// ---------------------------------------------------------------- layout
const navLinks = [
  ["/our-work/", "Our Work"],
  ["/about/", "About"],
  ["/service-area/", "Service Area"],
  ["/contact/", "Contact"],
];

function header(path, overlay) {
  const cur = (href) => (path === href || (href !== "/" && path.startsWith(href)) ? ' aria-current="page"' : "");
  return `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header${overlay ? " is-overlay" : ""}" data-header>
  <div class="container site-header__bar">
    <a class="brand" href="/" aria-label="${site.name}, home">${logo()}</a>
    <nav class="nav" aria-label="Primary">
      <ul class="nav__list">
        <li class="nav__item has-menu">
          <a class="nav__link" href="/services/"${cur("/services/")}>Services</a>
          <button class="nav__toggle" aria-expanded="false" aria-controls="menu-services"><span class="sr-only">Show services</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
          <div class="menu" id="menu-services">
            <div class="menu__inner">
              <ul>
                ${services.map((s) => `<li><a href="${svcUrl(s)}"${cur(svcUrl(s))}>${s.name}</a></li>`).join("")}
              </ul>
              <a class="menu__all" href="/services/">All services ${arrow}</a>
            </div>
          </div>
        </li>
        ${navLinks.map(([h, l]) => `<li class="nav__item"><a class="nav__link" href="${h}"${cur(h)}>${l}</a></li>`).join("")}
      </ul>
    </nav>
    <div class="site-header__actions">
      <a class="site-header__phone" href="${site.phoneHref}">${phoneIcon}<span>${site.phone}</span></a>
      ${estimateBtn("Free Estimate", "btn btn--small btn--primary site-header__cta")}
      <button class="menu-btn" aria-expanded="false" aria-controls="mobile-nav" data-menu-btn>
        <span class="menu-btn__lines" aria-hidden="true"></span><span class="sr-only">Menu</span>
      </button>
    </div>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav" hidden data-mobile-nav>
  <nav class="container" aria-label="Mobile">
    <p class="mobile-nav__label">Services</p>
    <ul class="mobile-nav__services">
      ${services.map((s) => `<li><a href="${svcUrl(s)}">${s.name}</a></li>`).join("")}
    </ul>
    <ul class="mobile-nav__main">
      <li><a href="/services/">All Services</a></li>
      ${navLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}
    </ul>
    <div class="mobile-nav__contact">
      ${estimateBtn()}
      <a class="btn btn--ghost" href="${site.phoneHref}">Call ${site.phone}</a>
      <a class="mobile-nav__email" href="mailto:${site.email}">${site.email}</a>
    </div>
  </nav>
</div>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="brand brand--footer" href="/" aria-label="${site.name}, home">${logo()}</a>
        <p>Family-owned, fully insured tree care for homes and properties across Stark County, Ohio. Pruning, removal, planting and honeybee tree removal.</p>
        <p class="site-footer__motto">${site.motto}</p>
      </div>
      <nav class="site-footer__col" aria-label="Services">
        <h2>Services</h2>
        <ul>${services.map((s) => `<li><a href="${svcUrl(s)}">${s.name}</a></li>`).join("")}</ul>
      </nav>
      <nav class="site-footer__col" aria-label="Company">
        <h2>Company</h2>
        <ul>
          <li><a href="/about/">About</a></li>
          <li><a href="/our-work/">Our Work</a></li>
          <li><a href="/service-area/">Service Area</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="/privacy-policy/">Privacy Policy</a></li>
          <li><a href="/terms-of-service/">Terms of Service</a></li>
        </ul>
      </nav>
      <div class="site-footer__col site-footer__contact">
        <h2>Contact</h2>
        <a class="site-footer__phone" href="${site.phoneHref}">${site.phone}</a>
        <a href="mailto:${site.email}">${site.email}</a>
        <p>Serving ${site.region}</p>
        ${estimateBtn("Request a Free Estimate", "btn btn--primary btn--small")}
        <a class="site-footer__social" href="${site.facebook}" target="_blank" rel="noopener">Follow us on Facebook${arrow}</a>
      </div>
    </div>
    <div class="site-footer__base">
      <p>© ${year} ${site.legalName}. All rights reserved.</p>
      <p>Family owned · Fully insured · Free estimates</p>
    </div>
  </div>
</footer>
<div class="sticky-cta" data-sticky-cta>
  <a class="sticky-cta__call" href="${site.phoneHref}">${phoneIcon}<span>Call</span></a>
  <a class="sticky-cta__estimate" href="${site.jobber}" target="_blank" rel="noopener" data-estimate>Free Estimate${arrow}</a>
</div>`;
}

function layout({ path, title, description, body, overlay = false, schema = [], ogImage = "canopy-lift", bodyClass = "" }) {
  const fullTitle = title.includes("Grounded Tree") ? title : `${title} | Grounded Tree`;
  const canonical = site.url + path;
  const graph = { "@context": "https://schema.org", "@graph": [business, ...schema] };
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add("js")</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#183019">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/assets/img/${ogImage}-1200.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/brand/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/assets/brand/webclip.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..800;1,62..125,400..800&family=Instrument+Sans:wght@400..600&display=swap">
<link rel="stylesheet" href="/assets/css/site.css">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
<script>/* Google Analytics 4: loads only on the live domain */if(location.hostname.endsWith("groundedtreeservices.com")){var g=document.createElement("script");g.async=true;g.src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}";document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config","${site.ga4}");}</script>
<script src="/assets/js/site.js" defer></script>
</head>
<body class="${bodyClass}">
${header(path, overlay)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>`;
}

// ---------------------------------------------------------------- shared blocks
function ctaBand({ title = "Let’s talk about your trees.", image = "mark-clarissa-helmets", pos = "50% 35%" } = {}) {
  return `
<section class="cta-band" aria-labelledby="cta-title">
  <div class="cta-band__media">${img(image, { pos })}</div>
  <div class="container cta-band__inner reveal">
    <p class="eyebrow eyebrow--light">Free estimates · ${site.region}</p>
    <h2 id="cta-title" class="cta-band__title">${title}</h2>
    <p class="cta-band__text">Request an estimate online in a couple of minutes through our secure scheduling portal, or speak with Mark &amp; Clarissa directly.</p>
    <div class="actions">
      ${estimateBtn()}
      <a class="btn btn--ghost-light" href="${site.phoneHref}">${phoneIcon}${site.phone}</a>
    </div>
    <a class="cta-band__email" href="mailto:${site.email}">${site.email}</a>
  </div>
</section>`;
}

function pageHead({ eyebrow, title, lede, crumbs = [] }) {
  return `
<section class="page-head">
  <div class="container">
    ${breadcrumbs(crumbs)}
    <p class="eyebrow">${eyebrow}</p>
    <h1 class="page-head__title">${title}</h1>
    ${lede ? `<p class="page-head__lede">${lede}</p>` : ""}
  </div>
</section>`;
}

function breadcrumbs(crumbs) {
  if (!crumbs.length) return "";
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${crumbs
    .map(([h, l], i) => (i === crumbs.length - 1 ? `<li aria-current="page">${l}</li>` : `<li><a href="${h}">${l}</a></li>`))
    .join("")}</ol></nav>`;
}

const crumbSchema = (crumbs) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["/", "Home"], ...crumbs].map(([h, l], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: l,
    item: site.url + h,
  })),
});

function pair(before, after, caption, sizes = "(min-width: 900px) 30vw, 50vw") {
  return `<figure class="pair">
    <div class="pair__frames">
      <div class="pair__frame">${img(before, { alt: `Before: ${caption}`, sizes })}<span class="pair__tag">Before</span></div>
      <div class="pair__frame">${img(after, { alt: `After: ${caption}`, sizes })}<span class="pair__tag">After</span></div>
    </div>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

// Stylised Stark County map, projected from real coordinates.
function areaMap({ id = "map" } = {}) {
  const B = { n: 40.988, s: 40.645, w: -81.65, e: -81.087 };
  const W = 640;
  const kx = Math.cos((40.8 * Math.PI) / 180);
  const H = Math.round((W * (B.n - B.s)) / ((B.e - B.w) * kx));
  const pad = 46;
  const px = (lon) => pad + ((lon - B.w) / (B.e - B.w)) * W;
  const py = (lat) => pad + ((B.n - lat) / (B.n - B.s)) * H;
  // label placement (left of the dot) chosen to avoid collisions
  const right = new Set(["Louisville", "Alliance", "Minerva", "Waynesburg", "East Canton", "Plain Township", "Canton", "North Canton", "Uniontown"]);
  const key = new Set(["Canton", "North Canton", "Alliance"]);
  const dots = towns
    .map((t) => {
      const x = px(t.lon).toFixed(1);
      const y = py(t.lat).toFixed(1);
      const anchor = right.has(t.name) ? "end" : "start";
      const dx = anchor === "end" ? -12 : 12;
      const cls = t.featured ? " is-featured" : key.has(t.name) ? "" : " is-minor";
      return `<g class="map__town${cls}"><circle cx="${x}" cy="${y}" r="${t.featured ? 6 : 3.5}"/><text x="${+x + dx}" y="${+y + 4}" text-anchor="${anchor}">${t.name}</text></g>`;
    })
    .join("");
  const vw = W + pad * 2;
  const vh = H + pad * 2;
  const neighbours = [
    ["Summit", px(-81.47), pad - 16, "middle"],
    ["Portage", px(-81.2), pad - 16, "middle"],
    ["Wayne", pad - 14, py(40.82), "end"],
    ["Tuscarawas", px(-81.45), pad + H + 28, "middle"],
    ["Carroll", px(-81.2), pad + H + 28, "middle"],
    ["Columbiana", pad + W + 14, py(40.76), "start"],
    ["Mahoning", pad + W + 14, py(40.94), "start"],
  ];
  return `<figure class="map" aria-labelledby="${id}-cap">
  <svg viewBox="-70 0 ${vw + 140} ${vh}" role="img" aria-labelledby="${id}-title">
    <title id="${id}-title">Map of Stark County, Ohio, showing communities we serve</title>
    <rect class="map__county" x="${pad}" y="${pad}" width="${W}" height="${H}"/>
    ${[0.25, 0.5, 0.75].map((f) => `<line class="map__grid" x1="${pad + W * f}" y1="${pad}" x2="${pad + W * f}" y2="${pad + H}"/><line class="map__grid" x1="${pad}" y1="${pad + H * f}" x2="${pad + W}" y2="${pad + H * f}"/>`).join("")}
    ${neighbours.map(([n, x, y, a]) => `<text class="map__neighbour" x="${x}" y="${y}" text-anchor="${a}">${n.toUpperCase()}</text>`).join("")}
    <text class="map__county-label" x="${pad + W - 16}" y="${pad + H - 18}" text-anchor="end">STARK COUNTY</text>
    ${dots}
  </svg>
  <figcaption id="${id}-cap">Stylized map of Stark County. Highlighted: Massillon, Louisville and Canal Fulton.</figcaption>
</figure>`;
}

// ---------------------------------------------------------------- pages
function home() {
  const t = testimonials[0];
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media">${img("canopy-lift", { eager: true, pos: "62% 46%" })}</div>
  <div class="container hero__inner">
    <h1 id="hero-title" class="hero__title"><span class="eyebrow eyebrow--light hero__eyebrow">Tree Service in Massillon, Canton &amp; Stark County</span> <span class="line">Exceptional Tree Care.</span> <em class="line">Rooted in Expertise.</em></h1>
    <p class="hero__motto">Tree care with intention. Guidance you can trust.</p>
    <p class="hero__lede">Pruning and removal for homes and commercial properties that value their trees. Planned carefully, climbed skillfully and finished cleanly by a family-owned, fully insured team.</p>
    <div class="actions hero__actions">
      ${estimateBtn()}
      <a class="btn btn--ghost-light" href="${site.phoneHref}">${phoneIcon}${site.phone}</a>
    </div>
  </div>
  <div class="hero__foot">
    <div class="container hero__foot-inner">
      <ul class="hero__facts">
        <li>Family owned</li><li>Fully insured</li><li>Free estimates</li><li>Eco-conscious</li>
      </ul>
      <p class="hero__caption">On the job: canopy pruning from the lift</p>
    </div>
  </div>
</section>

<section class="standard" aria-labelledby="standard-title">
  <div class="container">
    <div class="standard__grid">
      <div class="standard__intro reveal">
        <p class="eyebrow">The Grounded Standard</p>
        <h2 id="standard-title" class="standard__statement">Mature trees are among the most valuable features of a property, and the least forgiving of careless work.</h2>
        <p class="standard__text">Every job starts the same way: look closely, plan the work around your home and landscape, and choose the safest method rather than the quickest. That’s the standard behind every removal, every pruning cut and every cleanup we do.</p>
      </div>
      <figure class="standard__figure reveal">
        ${img("climber-spruce", { sizes: "(min-width: 900px) 34vw, 90vw", pos: "50% 30%" })}
      </figure>
    </div>
    <ol class="pillars">
      <li class="pillar reveal">
        <span class="pillar__num">I</span>
        <h3>Expertise</h3>
        <p>More than five years of hands-on tree care, a skilled climber for the trees machines can’t reach, and an Arborist’s eye for tree health. Our work follows recognized industry standards and ISA best practices.</p>
      </li>
      <li class="pillar reveal">
        <span class="pillar__num">II</span>
        <h3>Safety</h3>
        <p>Fully insured, with every precaution taken on every job. Where space is tight, trees are climbed and brought down in controlled sections, planned around everything beneath them.</p>
      </li>
      <li class="pillar reveal">
        <span class="pillar__num">III</span>
        <h3>Property protection</h3>
        <p>Our trucks stay off your lawn. A tracked lift or a climber does the work instead, and we leave the site as clean as we found it.</p>
      </li>
    </ol>
  </div>
</section>

<section class="services-preview" aria-labelledby="services-title">
  <div class="container">
    <header class="section-head reveal">
      <p class="eyebrow">Specialized Services</p>
      <h2 id="services-title" class="section-title">Four core disciplines,<br><em>one standard of care.</em></h2>
    </header>
    <div class="svc-index" data-svc-index>
      <div class="svc-index__media" aria-hidden="true">
        ${primary.map((s, i) => `<div class="svc-index__img${i === 0 ? " is-active" : ""}" data-svc-img="${s.slug}">${img(s.image, { alt: s.alt, sizes: "(min-width: 900px) 45vw, 100vw" })}</div>`).join("")}
      </div>
      <ol class="svc-index__list">
        ${primary
          .map(
            (s, i) => `<li class="svc-row reveal" data-svc="${s.slug}">
          <a href="${svcUrl(s)}" class="svc-row__link">
            <span class="svc-row__thumb">${img(s.image, { alt: "", sizes: "100vw" })}</span>
            <span class="svc-row__num">0${i + 1}</span>
            <span class="svc-row__body">
              <span class="svc-row__name">${s.name}</span>
              <span class="svc-row__summary">${s.summary}</span>
            </span>
            <span class="svc-row__go">${arrow}</span>
          </a>
        </li>`
          )
          .join("")}
      </ol>
    </div>
    <div class="svc-more reveal">
      <a class="link-arrow" href="/services/">Compare all services ${arrow}</a>
    </div>
  </div>
</section>

<section class="precision" aria-labelledby="precision-title">
  <div class="container precision__grid">
    <div class="precision__media reveal">
      <figure class="precision__main">${img("climber-tall-trunk", { sizes: "(min-width: 900px) 40vw, 90vw", pos: "50% 30%" })}</figure>
      <figure class="precision__inset">${img("aerial-lift-arrival", { sizes: "(min-width: 900px) 22vw, 50vw" })}</figure>
    </div>
    <div class="precision__content">
      <p class="eyebrow reveal">Precision in Every Detail</p>
      <h2 id="precision-title" class="section-title reveal">Craft you notice most in what <em>isn’t</em> disturbed.</h2>
      <p class="precision__lede reveal">Good tree work is measured as much by the lawn, the roofline and the garden beds as by the tree itself. The details below are how we protect them.</p>
      <dl class="details">
        <div class="detail reveal">
          <dt>Climbing for limited-access trees</dt>
          <dd>Fenced back yards, narrow side yards, limbs hanging over the roof: when no machine can reach a tree, Mark climbs it and takes it down piece by piece, close to homes, fences and outbuildings.</dd>
        </div>
        <div class="detail reveal">
          <dt>A tracked lift, not a bucket truck</dt>
          <dd>When a lift is the better tool, ours is a compact aerial lift on tracks that reaches high canopies without a heavy bucket truck. Our trucks stay on the driveway or street and never drive across your lawn.</dd>
        </div>
        <div class="detail reveal">
          <dt>Finished, not just felled</dt>
          <dd>Keep the logs as firewood or have everything hauled away. Stump grinding, topsoil and grass seed are also available, so the ground is ready for whatever comes next.</dd>
        </div>
      </dl>
    </div>
  </div>
</section>

<section class="work-preview" aria-labelledby="work-title">
  <div class="container">
    <header class="section-head section-head--split reveal">
      <div>
        <p class="eyebrow">Selected Work</p>
        <h2 id="work-title" class="section-title">Recent projects, <em>photographed on site.</em></h2>
      </div>
      <a class="link-arrow" href="/our-work/">View the full portfolio ${arrow}</a>
    </header>
    <div class="work-grid">
      <div class="work-grid__a reveal">${pair("barn-limbs-before", "barn-limbs-after", "Large broken limbs removed from over a barn", "(min-width: 900px) 26vw, 50vw")}</div>
      <figure class="work-grid__b tile reveal">${img("rigging-pine-removal", { sizes: "(min-width: 900px) 24vw, 50vw" })}<figcaption><span>Removal</span>Rigging a pine down in sections</figcaption></figure>
      <figure class="work-grid__c tile reveal">${img("honeybee-trunk-section", { sizes: "(min-width: 900px) 46vw, 100vw" })}<figcaption><span>Honeybee</span>Hive section preserved for relocation</figcaption></figure>
      <figure class="work-grid__d tile reveal">${img("backyard-removal", { sizes: "(min-width: 900px) 46vw, 100vw" })}<figcaption><span>Removal</span>Backyard removal, sectioned and cleared</figcaption></figure>
    </div>
  </div>
</section>

<section class="eco" aria-labelledby="eco-title">
  <div class="container eco__grid">
    <div class="eco__head reveal">
      <p class="eyebrow eyebrow--light">Environmental Responsibility</p>
      <h2 id="eco-title" class="section-title section-title--light">We take trees down.<br><em>We also put them back.</em></h2>
      <p class="eco__lede">Grounded Tree was built on the values of preservation and regeneration: caring for the environment is a way of giving back to the earth and to the generations who follow.</p>
      <figure class="eco__figure">${img("tree-hug", { sizes: "(min-width: 900px) 30vw, 90vw" })}</figure>
    </div>
    <ul class="eco__list">
      <li class="reveal"><h3>Pollinators protected</h3><p>When a tree with a honeybee colony has to come down, we partner with Mueller Honey Bee to move the hive safely, so the bees live on.</p></li>
      <li class="reveal"><h3>The right tree, in the right place</h3><p>New plantings are chosen for your soil, light, space and drainage, including native trees that support pollinators, birds and wildlife.</p></li>
    </ul>
  </div>
</section>

<section class="voice" aria-labelledby="voice-title">
  <div class="container voice__grid">
    <div class="voice__media reveal">${pair(t.before, t.after, "Large dead tree removed close to a home", "(min-width: 900px) 22vw, 45vw")}</div>
    <div class="voice__body reveal">
      <p class="eyebrow" id="voice-title">Client Testimonials</p>
      <blockquote class="voice__quote">
        <p>${t.quote}</p>
        <footer><span class="voice__stars" aria-label="Five out of five stars">★★★★★</span><cite>${t.attribution}</cite><span>${t.service}</span></footer>
      </blockquote>
      <a class="link-arrow" href="${site.facebook}" target="_blank" rel="noopener">More from our clients on Facebook ${arrow}</a>
    </div>
  </div>
</section>

<section class="area" aria-labelledby="area-title">
  <div class="container area__grid">
    <div class="area__copy reveal">
      <p class="eyebrow">Service Area</p>
      <h2 id="area-title" class="section-title">Proudly serving<br><em>Stark County.</em></h2>
      <p>From Massillon to Louisville, we bring careful, professional tree care to homes and properties across the county.</p>
      <ul class="town-list">${towns.map((t) => `<li${t.featured ? ' class="is-featured"' : ""}>${t.name}</li>`).join("")}</ul>
      <a class="link-arrow" href="/service-area/">Service area details ${arrow}</a>
    </div>
    <div class="area__map reveal">${areaMap({ id: "home-map" })}</div>
  </div>
</section>

${ctaBand()}
<script>/* Legacy single-page anchors from the previous site */(function(){var m={"#about":"/about/","#contact":"/contact/","#service-area":"/service-area/","#service-details":"/services/"};var h=(location.hash||"").toLowerCase();if(m[h])location.replace(m[h]);})();</script>`;
  return layout({
    path: "/",
    title: "Tree Service in Massillon & Canton, OH | Grounded Tree Service",
    description:
      "Family-owned, fully insured tree service in Massillon, Canton & Stark County, OH. Tree trimming and removal for homes and commercial properties. Free estimates.",
    overlay: true,
    body,
    bodyClass: "page-home",
  });
}

function servicesIndex() {
  const crumbs = [["/services/", "Services"]];
  const body = `
${pageHead({
  eyebrow: "Services",
  title: "Complete care for the trees <em>on your property.</em>",
  lede: "Four services, one team. From the first assessment to the final cleanup, every part of the job is handled by people who care how your property looks when we leave.",
  crumbs,
})}
<section class="svc-list">
  <div class="container">
    ${services
      .map(
        (s, i) => `<article class="svc-item reveal${i % 2 ? " is-flipped" : ""}">
      <a class="svc-item__media" href="${svcUrl(s)}" tabindex="-1" aria-hidden="true">${img(s.image, { alt: s.alt, sizes: "(min-width: 900px) 46vw, 100vw" })}</a>
      <div class="svc-item__body">
        <span class="svc-item__num">${String(i + 1).padStart(2, "0")}</span>
        <h2><a href="${svcUrl(s)}">${s.name}</a></h2>
        <p class="svc-item__headline">${s.headline}</p>
        <p>${s.summary}</p>
        <a class="link-arrow" href="${svcUrl(s)}" aria-label="About ${s.name}">Learn more ${arrow}</a>
      </div>
    </article>`
      )
      .join("")}
  </div>
</section>
${ctaBand({ title: "Not sure which service you need?" })}`;
  return layout({
    path: "/services/",
    title: "Tree Services in Stark County, Ohio",
    description:
      "Tree pruning and trimming, tree removal, professional tree planting and honeybee tree removal for homes and commercial properties across Stark County, Ohio.",
    body,
    schema: [crumbSchema(crumbs)],
  });
}

function servicePage(s) {
  const crumbs = [
    ["/services/", "Services"],
    [svcUrl(s), s.name],
  ];
  const galleryImgs = s.gallery.filter((g) => !g.endsWith("-after"));
  const gallery = s.gallery.length
    ? `<section class="svc-gallery" aria-label="${s.name} project photos">
    <div class="container svc-gallery__grid${galleryImgs.length === 1 ? " is-single" : galleryImgs.length === 3 ? " is-three" : ""}">
      ${galleryImgs
        .map((g) =>
          g.endsWith("-before")
            ? `<div class="reveal">${pair(g, g.replace("-before", "-after"), work.find((w) => w.pair?.[0] === g)?.caption || "")}</div>`
            : `<figure class="tile reveal">${img(g, { alt: alts[g] ?? work.find((w) => w.img === g)?.caption ?? s.name, sizes: "(min-width: 900px) 40vw, 100vw" })}${
                work.find((w) => w.img === g) ? `<figcaption>${work.find((w) => w.img === g).caption}</figcaption>` : ""
              }</figure>`
        )
        .join("")}
    </div>
  </section>`
    : "";
  const faqSchema = {
    "@type": "FAQPage",
    mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const serviceSchema = {
    "@type": "Service",
    name: s.name,
    serviceType: s.name,
    description: s.seoDescription,
    provider: { "@id": `${site.url}/#business` },
    areaServed: { "@type": "AdministrativeArea", name: "Stark County, Ohio" },
    url: site.url + svcUrl(s),
  };
  const body = `
<section class="svc-hero">
  <div class="svc-hero__media">${img(s.image, { alt: s.alt, eager: true, sizes: "(min-width: 900px) 55vw, 100vw" })}</div>
  <div class="svc-hero__panel">
    <div class="svc-hero__inner">
      ${breadcrumbs(crumbs)}
      <p class="eyebrow">${s.kicker}</p>
      <h1 class="svc-hero__title">${s.name} <span>in Stark County, Ohio</span></h1>
      <p class="svc-hero__headline">${s.headline}</p>
      <div class="actions">
        ${estimateBtn()}
        <a class="btn btn--ghost" href="${site.phoneHref}">${phoneIcon}${site.phone}</a>
      </div>
    </div>
  </div>
</section>

<section class="svc-body">
  <div class="container svc-body__grid">
    <div class="svc-body__main">
      <p class="svc-body__intro reveal">${s.intro}</p>
      ${s.body.map((p) => `<p class="reveal">${p}</p>`).join("")}
      ${
        s.partner
          ? `<p class="reveal"><a class="link-arrow" href="${s.partner.url}" target="_blank" rel="noopener">Visit ${s.partner.name} ${arrow}</a></p>`
          : ""
      }
      ${s.note ? `<p class="svc-note reveal">${treeMark("svc-note__mark")}<span>${s.note}</span></p>` : ""}
    </div>
    <aside class="svc-body__aside reveal" aria-labelledby="list-title">
      <h2 id="list-title">${s.listTitle}</h2>
      <ul class="check-list">
        ${s.list.map(([a, b]) => `<li><strong>${a}</strong>${b ? ` <span>${b}</span>` : ""}</li>`).join("")}
      </ul>
      <div class="svc-body__aside-cta">
        <p>Free estimates across Stark County.</p>
        ${estimateBtn("Schedule a Free Estimate", "btn btn--primary btn--small")}
      </div>
    </aside>
  </div>
</section>

${gallery}

<section class="faq" aria-labelledby="faq-title">
  <div class="container faq__grid">
    <h2 id="faq-title" class="section-title reveal">Common <em>questions.</em></h2>
    <div class="faq__list">
      ${s.faq.map(([q, a]) => `<details class="faq__item reveal"><summary>${q}<span aria-hidden="true"></span></summary><p>${a}</p></details>`).join("")}
    </div>
  </div>
</section>

<section class="related" aria-labelledby="related-title">
  <div class="container">
    <h2 id="related-title" class="eyebrow">Related services</h2>
    <ul class="related__list">
      ${s.related
        .map((r) => svc[r])
        .map(
          (r) => `<li class="reveal"><a href="${svcUrl(r)}">
        <span class="related__img">${img(r.image, { alt: r.alt, sizes: "(min-width: 900px) 30vw, 100vw" })}</span>
        <span class="related__name">${r.name}${arrow}</span>
        <span class="related__summary">${r.summary}</span>
      </a></li>`
        )
        .join("")}
    </ul>
  </div>
</section>

${ctaBand({ title: `Free estimates for ${s.name.toLowerCase()}.` })}`;
  return layout({
    path: svcUrl(s),
    title: s.seoTitle,
    description: s.seoDescription,
    body,
    schema: [serviceSchema, faqSchema, crumbSchema(crumbs)],
    ogImage: s.image,
    bodyClass: "page-service",
  });
}

function about() {
  const crumbs = [["/about/", "About"]];
  const body = `
<section class="about-hero">
  <div class="container about-hero__grid">
    <div class="about-hero__copy">
      ${breadcrumbs(crumbs)}
      <p class="eyebrow">About Grounded Tree</p>
      <h1 class="page-head__title">Rooted in family,<br><em>grounded in purpose.</em></h1>
      <p class="page-head__lede">Grounded Tree Service is owned and operated by Mark and Clarissa, a husband-and-wife team serving homeowners across Stark County, Ohio.</p>
    </div>
    <figure class="about-hero__figure">${img("mark-clarissa", { eager: true, sizes: "(min-width: 900px) 38vw, 100vw", pos: "50% 30%" })}<figcaption>Mark &amp; Clarissa</figcaption></figure>
  </div>
</section>

<section class="story">
  <div class="container"><div class="story__grid">
    <h2 class="story__title reveal">Our story</h2>
    <div class="story__body">
      <p class="story__lead reveal">Grounded Tree Service began as a solution to a challenge we faced as a family: finding more time to spend together.</p>
      <p class="reveal">For years, Mark worked third shift nearly every day of the week, and Clarissa left the corporate world in 2020 to focus on raising our children as a stay-at-home mom. While we were grateful for our individual roles, we knew we wanted something more: something that combined our passions and allowed us to create a better balance for our family.</p>
      <p class="reveal">Grounded Tree Service isn’t just a business to us. It’s a way to create a meaningful legacy for our family while doing what we love and serving our community. Inspired by the values of preservation and regeneration, the business was built on the belief that caring for the environment is a way to give back, not just to the earth but to the generations who follow. Every tree we care for represents a commitment to sustainable practice and the delicate balance of nature.</p>
    </div>
  </div></div>
</section>

<section class="mosaic" aria-label="Photos from our work and family">
  <div class="container mosaic__grid">
    <figure class="mosaic__a reveal">${img("first-removal", { sizes: "(min-width: 900px) 40vw, 100vw" })}<figcaption>Our first removal as Grounded Tree, August 2024</figcaption></figure>
    <figure class="mosaic__b reveal">${img("mark-clarissa-helmets", { sizes: "(min-width: 900px) 30vw, 100vw" })}</figure>
    <figure class="mosaic__c reveal">${img("family-on-site", { sizes: "(min-width: 900px) 30vw, 100vw" })}</figure>
  </div>
</section>

<section class="motto">
  <div class="container">
    <blockquote class="motto__quote reveal">
      <p>Whether we’re removing potential hazards, finding creative ways to reuse natural materials, or helping a neighbor in need, every project reflects our motto:</p>
      <strong>“Rooted in Family, Grounded in Purpose.”</strong>
    </blockquote>
  </div>
</section>

<section class="values" aria-labelledby="values-title">
  <div class="container">
    <h2 id="values-title" class="section-title reveal">What we <em>stand for.</em></h2>
    <ol class="values__list">
      <li class="reveal"><h3>Family-owned</h3><p>Grounded in strong family values, we lead by example to teach our children integrity, kindness and a deep respect for nature and for people.</p></li>
      <li class="reveal"><h3>Fully insured</h3><p>We are fully insured, giving you peace of mind and confidence in every job we take on.</p></li>
      <li class="reveal"><h3>Community-minded</h3><p>We thrive on meaningful relationships with our clients and community.</p></li>
      <li class="reveal"><h3>Experienced professionals</h3><p>With more than five years of hands-on tree care experience, we make sure every project is completed with safety, precision and care.</p></li>
    </ol>
  </div>
</section>

${ctaBand({ title: "Call Mark &amp; Clarissa today.", image: "backyard-removal", pos: "50% 50%" })}`;
  return layout({
    path: "/about/",
    title: "About Us: A Family-Owned Tree Service",
    description:
      "Meet Mark and Clarissa, the family behind Grounded Tree Service. A fully insured, family-owned tree care company serving Stark County, Ohio.",
    body,
    schema: [crumbSchema(crumbs)],
    ogImage: "mark-clarissa",
  });
}

function ourWork() {
  const crumbs = [["/our-work/", "Our Work"]];
  const cats = ["All", ...new Set(work.map((w) => w.cat))];
  const items = work
    .map((w, i) => {
      if (w.pair) return `<li class="gallery__item gallery__item--pair reveal" data-cat="${w.cat}">${pair(w.pair[0], w.pair[1], w.caption, "(min-width: 900px) 16vw, 45vw")}</li>`;
      return `<li class="gallery__item reveal" data-cat="${w.cat}"><figure>
        <button class="gallery__open" data-lightbox="${i}" aria-label="Enlarge: ${esc(w.caption)}">${img(w.img, { alt: alts[w.img] ?? w.caption, sizes: "(min-width: 1100px) 32vw, (min-width: 640px) 48vw, 100vw" })}</button>
        <figcaption><span>${w.cat}</span>${w.caption}</figcaption></figure></li>`;
    })
    .join("");
  const lightboxData = work
    .map((w, i) => (w.img ? { i, src: `/assets/img/${w.img}-${manifest[w.img].widths.at(-1)}.webp`, caption: w.caption } : null))
    .filter(Boolean);
  const body = `
${pageHead({
  eyebrow: "Our Work",
  title: "Selected projects from <em>across Stark County.</em>",
  lede: "Every photograph here was taken on a Grounded Tree job: removals in tight spaces, careful pruning and honeybee relocations.",
  crumbs,
})}
<section class="gallery">
  <div class="container">
    <div class="filters" role="group" aria-label="Filter projects">
      ${cats.map((c, i) => `<button class="filter${i === 0 ? " is-active" : ""}" data-filter="${c}" aria-pressed="${i === 0}">${c}</button>`).join("")}
    </div>
    <ul class="gallery__grid" data-gallery>${items}</ul>
  </div>
</section>
<dialog class="lightbox" data-lightbox-dialog aria-label="Project photo">
  <button class="lightbox__close" data-lightbox-close aria-label="Close">×</button>
  <button class="lightbox__nav lightbox__prev" data-lightbox-prev aria-label="Previous photo">‹</button>
  <figure><img alt="" data-lightbox-img><figcaption data-lightbox-cap></figcaption></figure>
  <button class="lightbox__nav lightbox__next" data-lightbox-next aria-label="Next photo">›</button>
</dialog>
<script type="application/json" id="lightbox-data">${JSON.stringify(lightboxData)}</script>
${ctaBand({ title: "Have a project in mind?" })}`;
  return layout({
    path: "/our-work/",
    title: "Our Work: Tree Care Projects in Stark County",
    description:
      "Photos from Grounded Tree Service projects across Stark County, Ohio: tree removal, pruning and honeybee tree removal.",
    body,
    schema: [crumbSchema(crumbs)],
    ogImage: "rigging-pine-removal",
  });
}

function serviceArea() {
  const crumbs = [["/service-area/", "Service Area"]];
  const body = `
${pageHead({
  eyebrow: "Service Area",
  title: "Proudly serving <em>Stark County, Ohio.</em>",
  lede: "From Massillon to Louisville, we bring careful, professional tree care to homes and properties across the county.",
  crumbs,
})}
<section class="area area--page">
  <div class="container area__grid">
    <div class="area__map reveal">${areaMap({ id: "page-map" })}</div>
    <div class="area__copy reveal">
      <h2 class="h3">Communities we serve</h2>
      <ul class="town-list town-list--full">${towns.map((t) => `<li${t.featured ? ' class="is-featured"' : ""}>${t.name}</li>`).join("")}</ul>
      <p>Don’t see your community? If you’re in Stark County, we’d be glad to hear from you. Call <a href="${site.phoneHref}">${site.phone}</a> or request an estimate online and we’ll confirm.</p>
      <h2 class="h3">Services available throughout the county</h2>
      <ul class="area__services">${services.map((s) => `<li><a href="${svcUrl(s)}">${s.name}</a></li>`).join("")}</ul>
    </div>
  </div>
</section>
${ctaBand({ title: "Book a free estimate at your property." })}`;
  return layout({
    path: "/service-area/",
    title: "Tree Service Area: Stark County, Ohio",
    description:
      "Grounded Tree Service serves Stark County, Ohio, including Massillon, Louisville, Canal Fulton, Canton, North Canton, Jackson Township and surrounding communities.",
    body,
    schema: [crumbSchema(crumbs)],
  });
}

function contact() {
  const crumbs = [["/contact/", "Contact"]];
  const body = `
${pageHead({
  eyebrow: "Contact",
  title: "Let’s talk about <em>your trees.</em>",
  lede: "Free estimates across Stark County. The fastest way to get on the schedule is our online estimate request. You can also call, email, or send a message below.",
  crumbs,
})}
<section class="contact">
  <div class="container contact__grid">
    <div class="contact__direct">
      <div class="contact__card contact__card--primary reveal">
        <p class="eyebrow eyebrow--light">Recommended</p>
        <h2>Request a free estimate online</h2>
        <p>Tell us about your property and trees, add photos if you like, and choose a convenient time through our secure Jobber scheduling portal.</p>
        ${estimateBtn("Start Your Estimate Request", "btn btn--light")}
      </div>
      <dl class="contact__lines reveal">
        <div><dt>Phone</dt><dd><a href="${site.phoneHref}">${site.phone}</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
        <div><dt>Service area</dt><dd><a href="/service-area/">${site.region}</a></dd></div>
        <div><dt>Follow</dt><dd><a href="${site.facebook}" target="_blank" rel="noopener">Facebook</a></dd></div>
      </dl>
    </div>
    <form class="form reveal" data-contact-form data-endpoint="${esc(site.formEndpoint)}" novalidate>
      <h2>Send us a message</h2>
      <div class="form__row">
        <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" required></div>
      </div>
      <div class="form__row">
        <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="f-town">Town or address <span class="opt">(optional)</span></label><input id="f-town" name="location" autocomplete="street-address"></div>
      </div>
      <div class="field">
        <label for="f-service">Service</label>
        <select id="f-service" name="service">
          <option value="">Not sure yet</option>
          ${services.map((s) => `<option>${s.name}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label for="f-msg">How can we help?</label><textarea id="f-msg" name="message" rows="5" required></textarea></div>
      <input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="form__foot">
        <button class="btn btn--primary" type="submit">Send Message${arrow}</button>
        <p class="form__note">We use your details only to respond to you. See our <a href="/privacy-policy/">Privacy Policy</a>.</p>
      </div>
      <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    </form>
  </div>
</section>`;
  return layout({
    path: "/contact/",
    title: "Contact Us & Free Estimates",
    description: `Request a free tree care estimate in Stark County, Ohio. Call ${site.phone}, email ${site.email}, or book online.`,
    body,
    schema: [crumbSchema(crumbs)],
  });
}

function legal(path, title, updated, html) {
  const crumbs = [[path, title]];
  return layout({
    path,
    title,
    description: `${title} for ${site.name}.`,
    body: `${pageHead({ eyebrow: `Last updated ${updated}`, title, crumbs })}<section class="legal"><div class="container"><div class="prose">${html}</div></div></section>`,
    schema: [crumbSchema(crumbs)],
  });
}

const privacyHtml = `
<p>Grounded Tree Services (“we,” “our,” or “us”) respects your privacy and is committed to protecting any personal information you share with us through this website.</p>
<h2>Information We Collect</h2>
<p>We may collect the following information when you interact with our website, contact forms, estimate requests, or scheduling tools:</p>
<ul><li>Name</li><li>Phone number</li><li>Email address</li><li>Property address</li><li>Photos of your property or trees (if submitted)</li><li>Any other information you voluntarily provide</li></ul>
<p>We do not knowingly collect information from children under 13.</p>
<h2>How We Use Your Information</h2>
<p>We use your information to:</p>
<ul><li>Respond to your inquiries</li><li>Schedule estimates and services</li><li>Provide customer support</li><li>Improve our services and website</li><li>Send appointment confirmations or important updates</li></ul>
<p>We do not sell or rent your personal information.</p>
<h2>Sharing of Information</h2>
<p>We only share information when necessary to operate our business, such as:</p>
<ul><li>With service software providers (for scheduling, CRM, invoicing, or communications)</li><li>With subcontractors working directly on your job when required</li><li>When required by law</li></ul>
<p>All partners are expected to keep your information confidential.</p>
<h2>Cookies &amp; Tracking</h2>
<p>Our website may use basic cookies or tracking tools to:</p>
<ul><li>Improve user experience</li><li>Monitor website traffic and performance</li></ul>
<p>You can disable cookies in your browser at any time.</p>
<h2>Data Security</h2>
<p>We take reasonable steps to protect your personal information using secure systems and reputable service providers. However, no online system is 100% secure.</p>
<h2>Your Rights</h2>
<p>You may request to:</p>
<ul><li>Access your personal information</li><li>Correct inaccurate information</li><li>Request deletion of your data</li></ul>
<h2>Third-Party Links</h2>
<p>Our website may contain links to other websites. We are not responsible for the privacy practices of those sites.</p>
<h2>Policy Updates</h2>
<p>This Privacy Policy may be updated occasionally. Any changes will be reflected on this page with a new revision date.</p>
<h2>Contact Information</h2>
<p>If you have questions about this Privacy Policy, please contact:</p>
<p>Grounded Tree Services<br><a href="mailto:${site.email}">${site.email}</a><br><a href="${site.phoneHref}">330-704-1610</a></p>`;

const termsHtml = `
<h2>1. Acceptance of Terms</h2>
<p>By requesting services, submitting a form on our website, communicating with Grounded Tree Services by phone, email, or text message, or accepting an estimate, you agree to the Terms of Service outlined below.</p>
<p>Grounded Tree Services reserves the right to modify or update these Terms of Service at any time without prior notice. Continued use of our services after any updates constitutes your acceptance of the revised terms.</p>
<h2>2. Services Provided</h2>
<p>Grounded Tree Services provides professional tree care services, including but not limited to:</p>
<ul><li>Tree trimming and pruning</li><li>Tree removal</li><li>Clearance pruning</li><li>Risk mitigation trimming</li><li>Storm cleanup</li><li>Debris removal</li></ul>
<p>All services are performed in accordance with recognized industry standards and International Society of Arboriculture (ISA) best practices. Scope of work will be defined in your approved estimate.</p>
<h2>3. Estimates &amp; Approvals</h2>
<p>All estimates are provided electronically through our customer management system (Jobber).</p>
<ul><li>Work will not begin until the estimate has been reviewed and formally approved.</li><li>Pricing reflects only the scope of work detailed in the estimate.</li><li>Any additional services requested outside of the original scope may require a revised estimate and approval prior to work being performed.</li></ul>
<p>Grounded Tree Services reserves the right to adjust pricing if site conditions differ materially from what was visible or disclosed at the time of estimate.</p>
<h2>4. Communication &amp; Text Messaging</h2>
<p>By providing your phone number and opting in, you consent to receive SMS/text communications from Grounded Tree Services related to:</p>
<ul><li>Estimate scheduling</li><li>Appointment confirmations and reminders</li><li>Service updates</li><li>Job-related communication</li><li>Invoices and payment reminders</li><li>Follow-up messages regarding completed services</li></ul>
<h3>Message Frequency</h3>
<p>Message frequency varies depending on your project and communication needs. Most customers receive appointment reminders and service-related updates.</p>
<h3>Message &amp; Data Rates</h3>
<p>Message and data rates may apply depending on your mobile carrier plan.</p>
<h3>Opt-Out Instructions</h3>
<p>You may opt out of receiving text messages at any time by replying: <strong>STOP</strong></p>
<p>After opting out, you will no longer receive SMS communications unless you re-enroll.</p>
<p>For assistance, reply: <strong>HELP</strong></p>
<p>Or contact us directly at:<br>Phone: <a href="${site.phoneHref}">330-704-1610</a><br>Email: <a href="mailto:${site.email}">${site.email}</a></p>
<h2>5. Payments</h2>
<p>Payment is due according to the terms specified on your invoice.</p>
<p>We accept approved forms of payment as listed on your invoice. Late payments may result in additional fees, service suspension, or collection actions where applicable.</p>
<p>Grounded Tree Services reserves the right to require deposits for certain projects.</p>
<h2>6. Property Access &amp; Customer Responsibilities</h2>
<p>Customers are responsible for ensuring:</p>
<ul><li>Clear and safe access to the work area</li><li>Removal of vehicles and personal property from the designated work zone</li><li>Pets are secured during service</li><li>Disclosure of known underground utilities, irrigation lines, septic systems, or hidden hazards</li></ul>
<p>Grounded Tree Services is not responsible for pre-existing property damage, concealed conditions, or items left within the work zone.</p>
<h2>7. Limitation of Liability</h2>
<p>Tree work involves inherent risks due to natural conditions and environmental factors.</p>
<p>While Grounded Tree Services takes all reasonable safety precautions, we are not liable for:</p>
<ul><li>Hidden decay, rot, or structural defects within trees</li><li>Pre-existing tree instability or failure</li><li>Unforeseen underground utilities or structural conditions</li><li>Damage resulting from conditions not visible or disclosed prior to service</li></ul>
<p>Liability, if any, shall be limited to the amount paid for the services rendered.</p>
<h2>8. Weather Delays</h2>
<p>For safety reasons, services may be postponed or rescheduled due to severe weather conditions, including high winds, lightning, heavy rain, or other unsafe working environments.</p>
<p>We will communicate any schedule adjustments as promptly as possible.</p>
<h2>9. Contact Information</h2>
<p>Grounded Tree Services<br>Website: <a href="${site.url}/">groundedtreeservices.com</a><br><a href="mailto:${site.email}">${site.email}</a><br><a href="${site.phoneHref}">330-704-1610</a></p>`;

function notFound() {
  return layout({
    path: "/404.html",
    title: "Page Not Found",
    description: "The page you were looking for could not be found.",
    body: `${pageHead({
      eyebrow: "404",
      title: "This branch <em>doesn’t lead anywhere.</em>",
      lede: `The page you’re looking for has moved or no longer exists. Try our <a href="/services/">services</a>, head <a href="/">home</a>, or call <a href="${site.phoneHref}">${site.phone}</a>.`,
    })}`,
  });
}

// ---------------------------------------------------------------- write
// Preview builds served from a sub-folder (e.g. GitHub Pages at /repo-name/)
// set BASE_PATH so root-relative links still resolve. Those copies are also
// marked noindex so they never compete with the real domain in search.
const BASE = (process.env.BASE_PATH || "").replace(/\/$/, "");
const sections = "assets|about|services|our-work|service-area|contact|privacy-policy|terms-of-service";
const rebase = (html) =>
  BASE
    ? html
        .replace(new RegExp(`(["'(,\\s])/(?=(?:${sections})\\b|["'])`, "g"), `$1${BASE}/`)
        .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">')
    : html;

function write(path, html) {
  const file = path.endsWith(".html") ? join(DIST, path) : join(DIST, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, rebase(html));
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(SRC, "assets"), join(DIST, "assets"), { recursive: true, filter: (p) => !p.endsWith("manifest.json") });

const pages = [
  ["/", home()],
  ["/services/", servicesIndex()],
  ...services.map((s) => [svcUrl(s), servicePage(s)]),
  ["/about/", about()],
  ["/our-work/", ourWork()],
  ["/service-area/", serviceArea()],
  ["/contact/", contact()],
  ["/privacy-policy/", legal("/privacy-policy/", "Privacy Policy", "January 8, 2026", privacyHtml)],
  ["/terms-of-service/", legal("/terms-of-service/", "Terms of Service", "February 23, 2026", termsHtml)],
];
for (const [p, html] of pages) write(p, html);
write("/404.html", notFound());

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map(([p]) => `  <url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`
);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// Redirects: previous URLs and likely aliases -> new pages (Netlify / Cloudflare Pages format)
const redirects = [
  ["/privacy-policy", "/privacy-policy/"],
  ["/terms-of-service", "/terms-of-service/"],
  ["/about-us", "/about/"],
  ["/contact-us", "/contact/"],
  ["/gallery", "/our-work/"],
  ["/portfolio", "/our-work/"],
  ["/services/professional-tree-planting", "/services/tree-planting/"],
  ["/services/tree-trimming", "/services/tree-pruning/"],
  ["/services/honeybee-removal", "/services/honeybee-tree-removal/"],
];
writeFileSync(join(DIST, "_redirects"), redirects.map(([a, b]) => `${a}  ${b}  301`).join("\n") + "\n");
writeFileSync(
  join(DIST, "vercel.json"),
  JSON.stringify({ trailingSlash: true, redirects: redirects.filter(([a]) => !a.endsWith("policy") && !a.endsWith("service")).map(([source, destination]) => ({ source, destination, permanent: true })) }, null, 2)
);
writeFileSync(
  join(DIST, "_headers"),
  `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/css/*\n  Cache-Control: public, max-age=3600\n/assets/js/*\n  Cache-Control: public, max-age=3600\n`
);
// GitHub Pages ignores the files above, so each old URL also gets a small page that forwards to its new home.
for (const [from, to] of redirects.filter(([a, b]) => `${a}/` !== b)) {
  const target = `${site.url}${to}`;
  write(from, `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Redirecting…</title>\n<link rel="canonical" href="${target}">\n<meta name="robots" content="noindex">\n<meta http-equiv="refresh" content="0; url=${to}">\n<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>\n</head>\n<body><p>This page has moved to <a href="${to}">${target}</a>.</p></body>\n</html>\n`);
}
// Custom domain for GitHub Pages
writeFileSync(join(DIST, "CNAME"), `${new URL(site.url).hostname}\n`);

console.log(`Built ${pages.length + 1} pages into ${DIST}`);
