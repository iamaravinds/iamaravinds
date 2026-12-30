// Draws every blueprint in assets/blueprint, in a light and a dark version.
// Run: node scripts/build-svgs.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = new URL('../assets/blueprint/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const themes = {
  light: { paper: '#f4f7fa', fill: '#ffffff', minor: '#e2eaf2', major: '#cbd9e7', line: '#1d4f91', ink: '#12305a', soft: '#4d6788', mark: '#d13f1c' },
  dark: { paper: '#103261', fill: '#0c2850', minor: '#183d70', major: '#234c84', line: '#a9cbf0', ink: '#f0f6fd', soft: '#a9c3e0', mark: '#ffc04d' },
};
const FONT = "'Barlow','DIN Alternate',Bahnschrift,'Segoe UI','Helvetica Neue',Arial,sans-serif";

const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 14}" font-weight="${o.weight ?? 500}" fill="${o.fill}" text-anchor="${o.anchor ?? 'start'}">${s}</text>`;

const sheet = (t, w, h, title, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs>
<pattern id="g1" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="${t.minor}" stroke-width=".7"/></pattern>
<pattern id="g2" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="${t.major}" stroke-width=".8"/></pattern>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="${t.line}" stroke-width="1" opacity=".55"/></pattern>
</defs>
<style>
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.pulse{animation:none}.move{display:none}}
</style>
<rect width="${w}" height="${h}" fill="${t.paper}"/>
<rect width="${w}" height="${h}" fill="url(#g1)"/><rect width="${w}" height="${h}" fill="url(#g2)"/>
<rect x="8" y="8" width="${w - 16}" height="${h - 16}" fill="none" stroke="${t.line}" stroke-width="1.4"/>
${body}
</svg>
`;

// A connector with a small packet travelling along it.
const wire = (t, d, delay = 0, dur = 3) =>
  `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="1.3"/>` +
  `<circle class="move" r="3.6" fill="${t.mark}" opacity="0"><animateMotion dur="${dur}s" begin="${delay}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.88;1" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></circle>`;

const dim = (t, x1, x2, y, label) => {
  const m = (x1 + x2) / 2, g = label.length * 3.6 + 8;
  const tick = (x) => `M${x - 4} ${y + 4}L${x + 4} ${y - 4}M${x} ${y - 9}V${y + 9}`;
  return `<path d="M${x1} ${y}H${m - g}M${m + g} ${y}H${x2}${tick(x1)}${tick(x2)}" stroke="${t.line}" stroke-width="1" fill="none"/>` +
    text(m, y + 4.5, label, { fill: t.soft, anchor: 'middle', size: 13 });
};

// The stack drawn as a building section: frontend on top, cloud as foundation.
const section = (t, x, y) => {
  const W = 350, H = 36, lift = 34;
  // Each floor: name, then one array of rooms per row.
  const floors = [
    ['Frontend', [['React', 'Vue']]],
    ['Backend', [['Node.js', 'Express']]],
    ['Data', [['PostgreSQL', 'DynamoDB'], ['Firebase', 'MongoDB']]],
    ['Testing', [['Playwright', 'Vitest', 'Jest']]],
    ['Build', [['Vite', 'Webpack']]],
  ];
  const height = H * floors.reduce((n, [, rows]) => n + rows.length, 0);
  const gy = y + height, sx = x + W - lift, x0 = x + 80, stops = [];
  let s = `<path d="M${x - 10} ${y}L${x + W / 2} ${y - 30}L${x + W + 10} ${y}Z" fill="${t.fill}" stroke="${t.line}" stroke-width="1.6"/>`;
  s += `<rect x="${x}" y="${y}" width="${W}" height="${height}" fill="${t.fill}" stroke="${t.line}" stroke-width="2"/>`;
  let fy = y;
  for (const [name, rows] of floors) {
    const h = rows.length * H;
    if (fy > y) s += `<path d="M${x} ${fy}H${sx}" stroke="${t.line}" stroke-width="2"/>`;
    s += text(x + 11, fy + h / 2 + 5, name, { fill: t.soft, size: 13 }) + `<path d="M${x0} ${fy}V${fy + h}" stroke="${t.line}" stroke-width="1"/>`;
    rows.forEach((rooms, r) => {
      const ry = fy + r * H, rw = (sx - x0) / rooms.length;
      if (r) s += `<path d="M${x0} ${ry}H${sx}" stroke="${t.line}" stroke-width="1"/>`;
      rooms.forEach((room, k) => {
        if (k) s += `<path d="M${x0 + k * rw} ${ry}V${ry + H}" stroke="${t.line}" stroke-width="1"/>`;
        s += text(x0 + (k + .5) * rw, ry + 23, room, { fill: t.ink, anchor: 'middle', size: 14, weight: 600 });
      });
    });
    stops.push(fy + h / 2 - 11);
    fy += h;
  }
  // Lift shaft: a request travelling through the layers.
  s += `<path d="M${sx} ${y}V${gy}" stroke="${t.line}" stroke-width="1.3"/><path d="M${sx + lift / 2} ${y}V${gy}" stroke="${t.line}" stroke-width=".8" stroke-dasharray="3 3"/>`;
  s += `<rect x="${sx + 8}" y="${stops[0]}" width="${lift - 16}" height="22" fill="${t.mark}"><animate class="move" attributeName="y" dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.07;.16;.23;.32;.39;.48;.55;.64;.74;1" keySplines="${Array(10).fill('.45 0 .3 1').join(';')}" values="${[...stops.flatMap((v) => [v, v]), stops[0]].join(';')}"/></rect>`;
  s += `<rect x="${x - 26}" y="${gy}" width="${W + 52}" height="34" fill="${t.fill}"/><rect x="${x - 26}" y="${gy}" width="${W + 52}" height="34" fill="url(#hatch)"/>`;
  s += `<path d="M${x - 26} ${gy}H${x + W + 26}" stroke="${t.line}" stroke-width="2.4"/>`;
  s += `<rect x="${x + W / 2 - 92}" y="${gy + 6}" width="184" height="22" fill="${t.fill}" stroke="${t.line}"/>` + text(x + W / 2, gy + 22, 'AWS, Docker, Jenkins', { fill: t.ink, anchor: 'middle', size: 15, weight: 600 });
  return s;
};

const hero = (t) => sheet(t, 840, 340, 'Aravind S, Associate Architect at SurveySparrow',
  'Blueprint of a building section where each floor is a layer of the stack: frontend, backend, data, testing and build, on a foundation of AWS, Docker and Jenkins.',
  `<path d="M36 96H392M36 166H392" stroke="${t.line}" stroke-width=".8" stroke-dasharray="7 5"/>
<text x="38" y="166" font-size="86" font-weight="700" fill="${t.ink}" textLength="350" lengthAdjust="spacingAndGlyphs">Aravind S</text>
${dim(t, 38, 388, 64, 'building software since 2016')}
${text(38, 206, 'Associate Architect at SurveySparrow', { fill: t.ink, size: 20, weight: 600 })}
${text(38, 236, 'I design agentic platforms and split large', { fill: t.soft, size: 16 })}
${text(38, 258, 'applications into services.', { fill: t.soft, size: 16 })}
${text(38, 304, 'Chennai, India', { fill: t.soft, size: 14 })}
${section(t, 452, 66)}`);

const career = (t) => {
  const X = (year) => 50 + (year - 2016) * 67; // to scale
  const roles = [
    { a: 2016.42, b: 2019.17, name: 'TCS', role: 'System Engineer', parts: ['CRM tool', 'SOAP + REST APIs'] },
    { a: 2019.17, b: 2021.08, name: 'Linarc', role: 'Senior Engineer', parts: ['Project app', 'Live dashboard', 'Messaging'] },
    { a: 2021.08, b: 2024.17, name: 'Pando', role: 'SDE, then SDE II', parts: ['Order management', 'Tracking', 'Team of 6'] },
    { a: 2024.17, b: 2027, name: 'SurveySparrow', role: 'Associate Architect', parts: ['Hawk testing platform', 'Autonomous team', 'Microservices', 'App-wide migration'], now: true },
  ];
  let s = '', y0 = 222;
  roles.forEach((r, i) => {
    const x = X(r.a) + 6, w = X(r.b) - X(r.a) - 12, y = y0 - i * 52, base = 338;
    s += `<path d="M${X(r.a)} ${y + 62}V${base}" stroke="${t.line}" stroke-width=".8" stroke-dasharray="4 4"/>`;
    if (i) s += wire(t, `M${x - 34} ${y + 52}V${y + 30}H${x}`, i * .7);
    s += `<rect x="${x}" y="${y}" width="${w}" height="60" fill="${t.fill}" stroke="${r.now ? t.mark : t.line}" stroke-width="${r.now ? 2.4 : 1.5}"/>`;
    s += text(x + 12, y + 26, r.name, { fill: t.ink, size: 18, weight: 700 }) + text(x + 12, y + 46, r.role, { fill: t.soft, size: 13 });
    if (r.now) s += `<circle class="pulse" cx="${x + w - 14}" cy="${y + 14}" r="4.5" fill="${t.mark}"/>`;
    r.parts.forEach((p, k) => { s += `<path d="M${x + 12} ${y + 60}V${y + 78 + k * 19}h8" fill="none" stroke="${t.line}"/>` + text(x + 26, y + 82.5 + k * 19, p, { fill: t.ink, size: 13 }); });
  });
  s += `<path d="M${X(2016)} 344H${X(2027)}" stroke="${t.line}" stroke-width="1.4"/>`;
  for (let y = 2016; y <= 2026; y++) s += `<path d="M${X(y)} 338V350" stroke="${t.line}"/>` + text(X(y), 367, y, { fill: t.soft, size: 13, anchor: 'middle' });
  return sheet(t, 840, 384, 'Career as a system diagram',
    'TCS from 2016, Linarc from 2019, Pando from 2021 and SurveySparrow from 2024 to now, drawn to scale on a timeline.',
    text(30, 44, 'Career, drawn to scale', { fill: t.ink, size: 22, weight: 700 }) + s);
};

// Work Highlights: title, one line, and a 44 x 44 outline drawing.
const work = [
  ['Hawk', 'Fully managed agentic automation framework.\nTest runs cut from 22 hrs to 8–10 hrs.', 'M8 16A16 16 0 0 1 37 17M36 28A16 16 0 0 1 7 27M37 8V17H28M7 36V27H16'],
  ['Autonomous team', 'Fully self-managed, autonomous agentic\nwebsite setup. Works with just a Slack message.', 'M4 4H16V16H4ZM28 4H40V16H28ZM4 28H16V40H4ZM28 28H40V40H28ZM16 10H28M16 34H28M10 16V28M34 16V28M16 16L28 28M28 16L16 28'],
  ['Microservices', 'Dependent modules split into services.', 'M3 14H19V30H3ZM30 3H41V13H30ZM30 17H41V27H30ZM30 31H41V41H30ZM19 22H30M25 8V36M25 8H30M25 36H30'],
  ['Whole-app migration', 'New framework, Node.js version and build.', 'M3 13H16V31H3ZM28 13H41V31H28ZM16 22H28M23 17L28 22L23 27'],
  ['Web performance', 'Core Web Vitals scores from 40% to 84%.', 'M4 4V40H40M11 40V29H18V40M25 40V10H32V40'],
  ['Developer platform', 'Release pipelines and a central prompt library.', 'M2 16H12V28H2ZM17 16H27V28H17ZM32 16H42V28H32ZM12 22H17M27 22H32'],
];
const agents = ['Competitor analyst', 'Impact analyser', 'Test selection', 'Automation writer', 'Bug analyser', 'Pipeline failure analyser'];
const agentGlyph = 'M16 16H28V28H16ZM22 3V16M22 28V41M3 22H16M28 22H41M19 3H25M19 41H25M3 19V25M41 19V25';
const tile = (t, x, y, w, title, line, glyph) =>
  `<rect x="${x}" y="${y}" width="${w}" height="84" fill="${t.fill}" stroke="${t.line}" stroke-width="1.4"/>` +
  `<path transform="translate(${x + 18} ${y + 20})" d="${glyph}" fill="none" stroke="${t.mark}" stroke-width="1.6"/>` +
  (([first, ...rest]) => text(x + 80, y + (rest.length ? 30 : 37), title, { fill: t.ink, size: 19, weight: 700 }) +
    [first, ...rest].map((l, i) => text(x + 80, y + (rest.length ? 51 : 60) + i * 18, l, { fill: t.soft, size: rest.length ? 13 : 14 })).join(''))(line.split('\n'));
const workSheet = (t) => sheet(t, 840, 468, 'Work Highlights', `ADLC agents: ${agents.join(', ')}. ` + work.map(([k, l]) => `${k}: ${l.replace('\n', ' ')}`).join(' '),
  text(30, 46, 'Work Highlights', { fill: t.ink, size: 24, weight: 700 }) + tile(t, 30, 66, 780, 'ADLC agents', agents.join(' · '), agentGlyph) +
  work.map(([title, line, glyph], i) => tile(t, 30 + (i % 2) * 396, 162 + Math.floor(i / 2) * 96, 384, title, line, glyph)).join(''));

const sectionOnly = (t) => sheet(t, 460, 330, 'The stack as a building section',
  'Floors from top to bottom: frontend, backend, data, testing and build, on a foundation of AWS, Docker and Jenkins.', section(t, 55, 62));

const drawings = { hero, career, section: sectionOnly, work: workSheet };
for (const [name, fn] of Object.entries(drawings))
  for (const [mode, t] of Object.entries(themes)) writeFileSync(new URL(`${name}-${mode}.svg`, OUT), fn(t));
console.log(`Wrote ${Object.keys(drawings).length * 2} files`);
