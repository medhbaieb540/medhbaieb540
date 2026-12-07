#!/usr/bin/env node
/*
 * Generates the profile's SVG assets: section titles, project cards, the
 * experience timeline and small inline icons.
 *
 *   node scripts/generate-assets.js
 *
 * Edit the data below (SECTIONS, PROJECTS, TIMELINE) and re-run.
 * No dependencies. SVGs are animated with SMIL/CSS, which GitHub renders.
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets');

// ---------- design tokens ----------
const C = {
  bg: '#0d1424', bg2: '#101a2e', line: '#1f2a44', text: '#e6edf3', mute: '#9fb0c8', dim: '#5f6f8c',
  cyan: '#22d3ee', green: '#34d399', amber: '#fbbf24', sky: '#38bdf8', coral: '#fb7185',
};
const SANS = "'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'SFMono-Regular', Menlo, 'Courier New', monospace";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 24x24 line icons (stroke only)
const ICON = {
  terminal: 'M4 6l5 5-5 5M12 17h8',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  briefcase: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18',
  pulse: 'M3 12h4l3-7 4 14 3-7h4',
  scale: 'M12 3v18M8 21h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z',
  people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-5 6-5s6 1.7 6 5M17 11a2.5 2.5 0 1 0 0-5M16 15c2.8.2 5 1.8 5 5',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10 3 6 4 7.5 7M12 7c2-4 6-3 4.5 0',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  box: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  build: 'M14 6l4 4-9 9H5v-4zM12 8l4 4',
  chart: 'M4 20V10M10 20V4M16 20v-7M3 20h18',
  learn: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
  lang: 'M4 5h10M9 3v2M6 5c1 4 4 7 7 8M12 5c-1 4-4 7-7 8M13 21l4-9 4 9M14.5 18h5',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
};
const iconPath = (name, color, x, y, w = 1.8) =>
  `<path d="${ICON[name]}" transform="translate(${x} ${y})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// approximate text widths (an SVG image has no font metrics)
const wMono = (s, size) => s.length * size * 0.6;
const wSans = (s, size) => [...s].reduce((a, ch) => a + (/[A-Z0-9#]/.test(ch) ? 0.64 : /[il.,'|· ]/.test(ch) ? 0.3 : 0.52), 0) * size;
const wrap = (s, max) => {
  const lines = []; let cur = '';
  s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > max) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; });
  if (cur.trim()) lines.push(cur.trim());
  return lines;
};

const write = (rel, svg) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, svg.trim() + '\n');
  console.log('wrote', path.relative(process.cwd(), f));
};

// ---------- section titles ----------
const SECTIONS = [
  { file: 'about', n: '01', title: 'About', icon: 'terminal', color: C.cyan },
  { file: 'stack', n: '02', title: 'Tech stack', icon: 'layers', color: C.sky },
  { file: 'projects', n: '03', title: 'Projects', icon: 'grid', color: C.green },
  { file: 'experience', n: '04', title: 'Experience', icon: 'briefcase', color: C.amber },
  { file: 'activity', n: '05', title: 'Activity', icon: 'pulse', color: C.cyan },
];
SECTIONS.forEach(s => {
  const tx = 62, titleW = wSans(s.title, 26);
  const lineX = Math.round(tx + titleW + 28);
  const len = 1188 - lineX;
  write(`sections/${s.file}.svg`, `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 64" width="1200" height="64" role="img" aria-label="${s.n} ${esc(s.title)}">
  <style>
    .draw { stroke-dasharray: ${len}; stroke-dashoffset: ${len}; animation: d 1.4s .2s cubic-bezier(.2,.7,.2,1) forwards; }
    @keyframes d { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .draw { animation: none; stroke-dashoffset: 0; } }
  </style>
  <rect x="2" y="10" width="44" height="44" rx="11" fill="${C.bg}" stroke="${s.color}" stroke-opacity=".55" stroke-width="1.5"/>
  ${iconPath(s.icon, s.color, 12, 20, 1.9)}
  <text x="${tx}" y="25" font-family="${MONO}" font-size="12" fill="${s.color}" letter-spacing="2">${s.n}</text>
  <text x="${tx}" y="50" font-family="${SANS}" font-size="26" font-weight="700" fill="${C.text}">${esc(s.title)}</text>
  <line x1="${lineX}" y1="40" x2="1188" y2="40" stroke="${C.line}" stroke-width="2"/>
  <line class="draw" x1="${lineX}" y1="40" x2="1188" y2="40" stroke="${s.color}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
  <circle cx="1188" cy="40" r="3.5" fill="${s.color}">
    <animate attributeName="opacity" values=".25;1;.25" dur="2.4s" repeatCount="indefinite"/>
  </circle>
</svg>`);
});

// ---------- project cards ----------
const STATUS = {
  live: { label: 'LIVE', color: C.green, pulse: true },
  private: { label: 'PRIVATE', color: C.amber, pulse: false },
  livePrivate: { label: 'LIVE · PRIVATE CODE', color: C.green, pulse: true },
  intern: { label: 'INTERNSHIP', color: C.sky, pulse: false },
};
const PROJECTS = [
  { file: 'savanda', icon: 'scale', accent: C.amber, title: 'Savanda', kicker: 'LEGAL SAAS · CLIENT PROJECT', status: 'private',
    desc: 'Law-practice management suite for Tunisian lawyers: case files, court agenda, fees and invoicing, client trust funds. Arabic RTL interface.',
    tech: ['React', 'React Query', 'Express', 'Prisma', 'PostgreSQL', 'Redis'] },
  { file: 'inaba', icon: 'people', accent: C.sky, title: 'Inaba', kicker: 'TWO-SIDED MARKETPLACE', status: 'private',
    desc: 'Legal-delegation marketplace connecting lawyers with junior lawyers and clerks for court missions across Tunisia. API, admin dashboard and mobile app.',
    tech: ['NestJS', 'Prisma', 'PostgreSQL', 'BullMQ', 'AWS S3', 'Docker'] },
  { file: 'fiori', icon: 'gift', accent: C.coral, title: 'Fiori For You', kicker: 'E-COMMERCE · FIORIFORYOU.COM', status: 'livePrivate',
    desc: 'Gift store in production. I maintain the React storefront and the PHP/MySQL back office (products, orders, reviews), plus SEO and caching.',
    tech: ['React', 'PHP', 'MySQL', 'JSON-LD', 'Apache'] },
  { file: 'hammamia', icon: 'globe', accent: C.green, title: 'Hammamia.tn', kicker: 'LAW-FIRM SITE · HAMMAMIA.TN', status: 'live',
    desc: 'Bilingual FR/EN site I built and maintain, with a custom admin panel. Took it from Google position ~84 to #1 for "cabinet avocat tunis".',
    tech: ['PHP', 'MySQL', 'JavaScript', '#1 on Google', '51k impressions'] },
  { file: 'portfolio', icon: 'code', accent: C.cyan, title: 'Portfolio', kicker: '3D PORTFOLIO · VERCEL', status: 'live',
    desc: 'Personal site with Three.js and GSAP animations, an Express/PostgreSQL back end and a JWT-protected admin dashboard.',
    tech: ['React', 'Three.js', 'GSAP', 'Express', 'PostgreSQL'] },
  { file: 'preventis', icon: 'box', accent: C.sky, title: 'Preventis · Stock', kicker: 'ERP MODULE · 2026', status: 'intern',
    desc: 'Stock module: inventory ledger with fiscal-year opening and closing stock, request and approval workflow, low-stock email alerts.',
    tech: ['React', 'Redux', 'Spring Boot', 'MySQL'] },
];
PROJECTS.forEach((p, i) => {
  const W = 600, H = 300, st = STATUS[p.status];
  const pillW = Math.round(wMono(st.label, 11) + 38);
  const lines = wrap(p.desc, 52);
  let cx = 28;
  const chips = p.tech.map(t => {
    const w = Math.round(wMono(t, 13) + 22);
    const g = `<g transform="translate(${cx} 246)"><rect width="${w}" height="30" rx="15" fill="${p.accent}" fill-opacity=".1" stroke="${p.accent}" stroke-opacity=".35"/><text x="${w / 2}" y="20" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${C.text}" fill-opacity=".85">${esc(t)}</text></g>`;
    cx += w + 8; return g;
  }).join('\n    ');
  if (cx > W - 20) console.warn(`  ! chips overflow on ${p.file} (${cx}px)`);
  write(`cards/${p.file}.svg`, `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(p.title)}: ${esc(p.desc)} Status: ${st.label}. Stack: ${esc(p.tech.join(', '))}.">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg}"/></linearGradient>
    <radialGradient id="halo" cx="1" cy="0" r="1"><stop offset="0" stop-color="${p.accent}" stop-opacity=".16"/><stop offset=".6" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    <style>
      .in { animation: in .7s ${(0.12 * i).toFixed(2)}s cubic-bezier(.2,.7,.2,1) both; }
      @keyframes in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      .bar { animation: bar 1s ${(0.12 * i + 0.2).toFixed(2)}s cubic-bezier(.2,.7,.2,1) both; }
      @keyframes bar { from { transform: scaleY(0); } to { transform: scaleY(1); } }
      @media (prefers-reduced-motion: reduce) { .in, .bar { animation: none; } }
    </style>
  </defs>
  <g class="in">
    <g clip-path="url(#card)">
      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <rect width="${W}" height="${H}" fill="url(#halo)"/>
      <rect class="bar" width="4" height="${H}" fill="${p.accent}"/>
    </g>
    <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="15.5" fill="none" stroke="${C.line}" stroke-width="1.5"/>

    <rect x="28" y="26" width="48" height="48" rx="12" fill="${p.accent}" fill-opacity=".1" stroke="${p.accent}" stroke-opacity=".5"/>
    ${iconPath(p.icon, p.accent, 40, 38, 1.9)}
    <text x="92" y="47" font-family="${SANS}" font-size="26" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
    <text x="92" y="70" font-family="${MONO}" font-size="12.5" fill="${p.accent}" letter-spacing="1.2">${esc(p.kicker)}</text>

    <g transform="translate(${W - 24 - pillW} 30)">
      <rect width="${pillW}" height="26" rx="13" fill="${st.color}" fill-opacity=".1" stroke="${st.color}" stroke-opacity=".45"/>
      <circle cx="15" cy="13" r="4" fill="${st.color}">${st.pulse ? '<animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/>' : ''}</circle>
      ${st.pulse ? `<circle cx="15" cy="13" r="4" fill="none" stroke="${st.color}"><animate attributeName="r" values="4;10" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}
      <text x="27" y="17.5" font-family="${MONO}" font-size="11" font-weight="700" fill="${st.color}" letter-spacing="1">${st.label}</text>
    </g>

    ${lines.map((l, k) => `<text x="28" y="${120 + k * 27}" font-family="${SANS}" font-size="18" fill="${C.mute}">${esc(l)}</text>`).join('\n    ')}

    ${chips}
  </g>
</svg>`);
});

// ---------- experience timeline ----------
const TIMELINE = [
  { when: '2024 → 2029', title: 'Engineering degree', org: 'ESPRIT · Tunis', note: 'Computer Science, 3rd year', color: C.sky },
  { when: 'SUMMER 2025', title: 'SEO Intern', org: 'OwlCom', note: 'Law-firm site: #84 → #1 on Google', color: C.green },
  { when: 'SUMMER 2026', title: 'Full-Stack Intern', org: 'Preventis', note: 'Stock module · React + Spring Boot', color: C.amber },
  { when: 'NOW', title: 'Client platforms', org: 'Savanda · Inaba · Fiori', note: 'Building and maintaining in prod', color: C.cyan, now: true },
];
{
  const W = 1200, H = 250, y = 96, xs = [150, 450, 750, 1050];
  const nodes = TIMELINE.map((t, i) => {
    const x = xs[i], d = (0.35 + i * 0.3).toFixed(2);
    return `
  <g class="node" style="animation-delay:${d}s">
    <text x="${x}" y="${y - 30}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${t.color}" letter-spacing="2">${esc(t.when)}</text>
    ${t.now ? `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${t.color}"><animate attributeName="r" values="9;22" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="1.8s" repeatCount="indefinite"/></circle>` : ''}
    <circle cx="${x}" cy="${y}" r="13" fill="${C.bg}" stroke="${t.color}" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="5" fill="${t.color}"/>
    <text x="${x}" y="${y + 50}" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="700" fill="${C.text}">${esc(t.title)}</text>
    <text x="${x}" y="${y + 74}" text-anchor="middle" font-family="${MONO}" font-size="12.5" fill="${t.color}">${esc(t.org)}</text>
    <text x="${x}" y="${y + 98}" text-anchor="middle" font-family="${SANS}" font-size="14" fill="${C.mute}">${esc(t.note)}</text>
  </g>`;
  }).join('');
  write('timeline.svg', `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Timeline: ${TIMELINE.map(t => esc(`${t.when} ${t.title} at ${t.org} (${t.note})`)).join('; ')}">
  <defs>
    <linearGradient id="ln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.sky}"/><stop offset=".35" stop-color="${C.green}"/><stop offset=".7" stop-color="${C.amber}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>
    <style>
      .draw { stroke-dasharray: 900; stroke-dashoffset: 900; animation: d 1.6s .1s cubic-bezier(.2,.7,.2,1) forwards; }
      @keyframes d { to { stroke-dashoffset: 0; } }
      .node { opacity: 0; animation: n .6s ease-out forwards; }
      @keyframes n { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      @media (prefers-reduced-motion: reduce) { .draw, .node { animation: none; opacity: 1; stroke-dashoffset: 0; } }
    </style>
  </defs>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${C.bg}" stroke="${C.line}" stroke-width="1.5"/>
  <line x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
  <line class="draw" x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" stroke="url(#ln)" stroke-width="3" stroke-linecap="round"/>
  <circle r="3.5" fill="#fff" opacity=".9"><animateMotion dur="3.2s" begin="1.8s" repeatCount="indefinite" path="M${xs[0]} ${y} H${xs[3]}"/></circle>
  ${nodes}
</svg>`);
}

// ---------- small inline icons (About list) ----------
[['build', C.cyan], ['chart', C.green], ['learn', C.amber], ['lang', C.sky], ['lock', C.amber]].forEach(([name, color]) => {
  write(`icons/${name}.svg`, `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="${name}">
  ${iconPath(name, color, 0, 0, 2)}
</svg>`);
});
