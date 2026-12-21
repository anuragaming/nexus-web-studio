export type AssetCategory = 'Abstract' | 'Product' | 'Architecture' | 'Food & Mood' | 'People';

export interface BuiltinAsset {
  id: string;
  name: string;
  category: AssetCategory;
  width: number;
  height: number;
  svg: string;
  dataUrl: string;
}

const wrap = (w: number, h: number, body: string, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const sans = `font-family="Arial, Helvetica, sans-serif"`;

function make(id: string, name: string, category: AssetCategory, width: number, height: number, svg: string): BuiltinAsset {
  return { id, name, category, width, height, svg, dataUrl: toDataUrl(svg) };
}

/* ------------------------------------------------------------------ */
/* Abstract                                                            */
/* ------------------------------------------------------------------ */

const aurora = make(
  'aurora',
  'Aurora Grid',
  'Abstract',
  1200,
  800,
  wrap(
    1200,
    800,
    `
    <rect width="1200" height="800" fill="#080a12"/>
    <g opacity=".9">
      <circle cx="260" cy="210" r="300" fill="url(#au-a)"/>
      <circle cx="930" cy="250" r="320" fill="url(#au-b)"/>
      <circle cx="680" cy="690" r="330" fill="url(#au-c)"/>
      <circle cx="120" cy="690" r="220" fill="url(#au-d)"/>
    </g>
    <g stroke="#fff" stroke-opacity=".08">
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 120} 0V800"/>`).join('')}
      ${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${i * 120}H1200"/>`).join('')}
    </g>
    <circle cx="600" cy="400" r="180" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>
    <circle cx="600" cy="400" r="260" stroke="#fff" stroke-opacity=".08" stroke-width="1.5"/>
    <circle cx="600" cy="400" r="56" fill="#0b0d16" stroke="#d6ff5f" stroke-width="2"/>
    <path d="M580 422V378l40 44v-44" stroke="#d6ff5f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    ${[[170, 130], [1020, 110], [900, 660], [300, 620], [760, 180], [480, 700], [1080, 420], [80, 390]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 3}" fill="#fff" fill-opacity=".7"/>`)
      .join('')}
    `,
    `
    <radialGradient id="au-a" cx=".5" cy=".5" r=".5"><stop stop-color="#7b6cff"/><stop offset="1" stop-color="#7b6cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="au-b" cx=".5" cy=".5" r=".5"><stop stop-color="#2fd6c8"/><stop offset="1" stop-color="#2fd6c8" stop-opacity="0"/></radialGradient>
    <radialGradient id="au-c" cx=".5" cy=".5" r=".5"><stop stop-color="#c9f45c"/><stop offset="1" stop-color="#c9f45c" stop-opacity="0"/></radialGradient>
    <radialGradient id="au-d" cx=".5" cy=".5" r=".5"><stop stop-color="#ff5d8f"/><stop offset="1" stop-color="#ff5d8f" stop-opacity="0"/></radialGradient>`,
  ),
);

const bloom = make(
  'bloom',
  'Bloom Collage',
  'Abstract',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <rect width="1200" height="900" fill="#ff6b3d"/>
    <circle cx="990" cy="140" r="230" fill="#ffd447"/>
    <rect x="70" y="80" width="420" height="560" rx="210" fill="#fff3df"/>
    <rect x="120" y="130" width="320" height="460" rx="160" fill="#1b1b1f"/>
    <circle cx="280" cy="360" r="96" fill="#8b7dff"/>
    <path d="M280 264a96 96 0 0 1 96 96h-96z" fill="#ffd447"/>
    <path d="M280 456a96 96 0 0 1-96-96h96z" fill="#4bd6c4"/>
    <rect x="560" y="470" width="560" height="360" rx="180" fill="#ffe9d2"/>
    <circle cx="720" cy="650" r="92" fill="#1f5eff"/>
    <circle cx="850" cy="650" r="92" fill="#ffd447"/>
    <circle cx="980" cy="650" r="92" fill="#ff6b9d"/>
    <circle cx="785" cy="650" r="92" fill="#8b7dff" fill-opacity=".85"/>
    <path d="M560 190c120-80 260-70 380 20s180 130 260 110" stroke="#1b1b1f" stroke-width="16" stroke-linecap="round"/>
    <path d="M590 250c100-60 220-50 320 24s150 100 220 84" stroke="#fff3df" stroke-width="8" stroke-linecap="round"/>
    <g fill="#1b1b1f">
      <circle cx="560" cy="330" r="14"/><circle cx="612" cy="330" r="14"/><circle cx="664" cy="330" r="14"/>
      <circle cx="716" cy="330" r="14"/><circle cx="768" cy="330" r="14"/>
    </g>
    <path d="M980 250l34 62 68 10-49 48 12 68-65-34-65 34 12-68-49-48 68-10z" fill="#fff3df" stroke="#1b1b1f" stroke-width="10" stroke-linejoin="round"/>
    `,
  ),
);

const waves = make(
  'waves',
  'Tidal Waves',
  'Abstract',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="wv-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0c1c4f"/><stop offset="1" stop-color="#0f7f95"/></linearGradient>
      <linearGradient id="wv-1" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#2ee6c5"/><stop offset="1" stop-color="#8b7dff"/></linearGradient>
      <linearGradient id="wv-2" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#ffd447"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#wv-bg)"/>
    <circle cx="860" cy="230" r="118" fill="#ffe8a3"/>
    <circle cx="860" cy="230" r="168" stroke="#ffe8a3" stroke-opacity=".3" stroke-width="2"/>
    <path d="M0 540c150-120 300-120 450 0s300 120 450 0 300-120 450 0v360H0z" fill="#0a2a66"/>
    <path d="M0 610c160-130 320-130 480 0s320 130 480 0 240-90 400 0v290H0z" fill="url(#wv-1)" fill-opacity=".9"/>
    <path d="M0 710c180-110 340-110 520 0s340 110 520 0 200-70 380 0v190H0z" fill="#071a3e"/>
    <path d="M0 780c200-100 380-100 580 0s380 100 580 0 200-50 380 0" stroke="url(#wv-2)" stroke-width="10" stroke-linecap="round"/>
    <path d="M120 330c90-50 190-50 280 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    <path d="M120 360c120-60 250-60 370 0" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
    `,
  ),
);

const meshCoral = make(
  'mesh-coral',
  'Coral Mesh',
  'Abstract',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <filter id="mc-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="95"/></filter>
      <linearGradient id="mc-card" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="#f6ede2"/>
    <g filter="url(#mc-blur)">
      <circle cx="250" cy="230" r="240" fill="#ff7a59"/>
      <circle cx="900" cy="190" r="260" fill="#ffd36e"/>
      <circle cx="1010" cy="700" r="250" fill="#8b7dff"/>
      <circle cx="250" cy="740" r="230" fill="#62d8c9"/>
      <circle cx="590" cy="470" r="190" fill="#ff8fb1"/>
    </g>
    <rect x="370" y="250" width="460" height="400" rx="40" fill="url(#mc-card)" stroke="#fff" stroke-width="2"/>
    <circle cx="470" cy="360" r="30" fill="#1c1916"/>
    <rect x="520" y="342" width="170" height="14" rx="7" fill="#1c1916" fill-opacity=".82"/>
    <rect x="520" y="366" width="110" height="10" rx="5" fill="#1c1916" fill-opacity=".35"/>
    <rect x="420" y="440" width="360" height="14" rx="7" fill="#1c1916" fill-opacity=".16"/>
    <rect x="420" y="470" width="290" height="14" rx="7" fill="#1c1916" fill-opacity=".12"/>
    <rect x="420" y="540" width="150" height="46" rx="23" fill="#1c1916"/>
    <rect x="450" y="557" width="90" height="12" rx="6" fill="#fff" fill-opacity=".9"/>
    <circle cx="700" cy="563" r="24" stroke="#1c1916" stroke-width="2" stroke-opacity=".4"/>
    `,
  ),
);

/* ------------------------------------------------------------------ */
/* Product / work                                                      */
/* ------------------------------------------------------------------ */

const dashboard = make(
  'dashboard',
  'Northstar Dashboard',
  'Product',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="db-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#070a14"/><stop offset="1" stop-color="#141b35"/></linearGradient>
      <linearGradient id="db-window" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#111827"/><stop offset="1" stop-color="#0c1222"/></linearGradient>
      <linearGradient id="db-area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8b7dff" stop-opacity=".55"/><stop offset="1" stop-color="#8b7dff" stop-opacity="0"/></linearGradient>
      <linearGradient id="db-line" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8b7dff"/><stop offset="1" stop-color="#c9f45c"/></linearGradient>
      <linearGradient id="db-bar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c9f45c"/><stop offset="1" stop-color="#8b7dff"/></linearGradient>
      <radialGradient id="db-glow" cx=".5" cy=".5" r=".5"><stop stop-color="#8b7dff" stop-opacity=".55"/><stop offset="1" stop-color="#8b7dff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#db-bg)"/>
    <circle cx="170" cy="150" r="330" fill="url(#db-glow)"/>
    <circle cx="1050" cy="760" r="300" fill="url(#db-glow)" opacity=".55"/>
    <rect x="86" y="74" width="1028" height="752" rx="28" fill="url(#db-window)" stroke="#2c3654" stroke-width="2"/>
    <rect x="86" y="74" width="212" height="752" rx="28" fill="#0a0f1d"/>
    <rect x="270" y="74" width="28" height="752" fill="#0a0f1d"/>
    <circle cx="128" cy="122" r="14" fill="#c9f45c"/>
    <path d="M122 128v-12l12 12v-12" stroke="#0b1020" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="152" y="128" fill="#f4f6ff" ${sans} font-size="18" font-weight="700">Northstar</text>
    <rect x="112" y="174" width="160" height="44" rx="12" fill="#8b7dff" fill-opacity=".18"/>
    <rect x="128" y="190" width="16" height="12" rx="3" stroke="#b8adff" stroke-width="2"/>
    <text x="156" y="201" fill="#e6e2ff" ${sans} font-size="14" font-weight="600">Overview</text>
    ${[
      [246, 'Reports'],
      [294, 'Funnels'],
      [342, 'Customers'],
      [390, 'Automations'],
      [438, 'Integrations'],
    ]
      .map(
        ([y, label]) => `<rect x="128" y="${Number(y) - 7}" width="16" height="14" rx="4" stroke="#6f7b9a" stroke-width="2"/><text x="156" y="${Number(y) + 5}" fill="#8793b2" ${sans} font-size="14">${label}</text>`,
      )
      .join('')}
    <rect x="112" y="726" width="160" height="62" rx="16" fill="#121a2e" stroke="#26314d"/>
    <circle cx="138" cy="757" r="14" fill="#ffb86b"/>
    <rect x="160" y="746" width="76" height="9" rx="4.5" fill="#e7ebf7"/>
    <rect x="160" y="762" width="52" height="7" rx="3.5" fill="#6f7b9a"/>
    <text x="330" y="132" fill="#f4f6ff" ${sans} font-size="26" font-weight="700">Overview</text>
    <text x="330" y="158" fill="#8793b2" ${sans} font-size="14">Monday, 14 October · All workspaces</text>
    <rect x="982" y="104" width="108" height="40" rx="12" fill="#c9f45c"/>
    <text x="1014" y="129" fill="#0b1020" ${sans} font-size="14" font-weight="700">Export</text>
    ${[
      [330, 'Revenue', '$48,290', '+18.4%', '#c9f45c'],
      [578, 'Active users', '12,840', '+9.2%', '#8b7dff'],
      [826, 'Conversion', '4.82%', '+2.1%', '#62d8c9'],
    ]
      .map(
        ([x, label, value, delta, color]) => `
        <rect x="${x}" y="186" width="226" height="112" rx="18" fill="#141c31" stroke="#26314d"/>
        <text x="${Number(x) + 20}" y="218" fill="#8793b2" ${sans} font-size="13">${label}</text>
        <text x="${Number(x) + 20}" y="258" fill="#f4f6ff" ${sans} font-size="28" font-weight="700">${value}</text>
        <rect x="${Number(x) + 148}" y="238" width="62" height="24" rx="12" fill="${color}" fill-opacity=".16"/>
        <text x="${Number(x) + 160}" y="255" fill="${color}" ${sans} font-size="12" font-weight="700">${delta}</text>`,
      )
      .join('')}
    <rect x="330" y="322" width="506" height="458" rx="20" fill="#11192c" stroke="#26314d"/>
    <text x="356" y="362" fill="#f4f6ff" ${sans} font-size="16" font-weight="700">Revenue trend</text>
    <text x="356" y="384" fill="#8793b2" ${sans} font-size="12">Last 30 days</text>
    <rect x="742" y="346" width="68" height="26" rx="13" fill="#1b2540"/>
    <text x="757" y="363" fill="#a9b4cf" ${sans} font-size="11">30 days</text>
    ${[440, 500, 560, 620, 680, 740].map((y) => `<path d="M356 ${y}H810" stroke="#27324d" stroke-dasharray="4 6"/>`).join('')}
    <path d="M356 700L420 660L480 676L548 590L612 614L676 536L742 560L810 468V748H356z" fill="url(#db-area)"/>
    <path d="M356 700L420 660L480 676L548 590L612 614L676 536L742 560L810 468" stroke="url(#db-line)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${[[420, 660], [548, 590], [676, 536], [810, 468]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#0e1528" stroke="#c9f45c" stroke-width="4"/>`).join('')}
    <rect x="856" y="322" width="234" height="458" rx="20" fill="#11192c" stroke="#26314d"/>
    <text x="880" y="362" fill="#f4f6ff" ${sans} font-size="16" font-weight="700">By channel</text>
    ${[
      [406, 132, '#8b7dff', 'Organic'],
      [476, 98, '#c9f45c', 'Paid'],
      [546, 76, '#62d8c9', 'Referral'],
      [616, 54, '#ffb86b', 'Email'],
      [686, 36, '#ff7a9c', 'Social'],
    ]
      .map(
        ([y, w, color, label]) => `
        <text x="880" y="${Number(y) + 4}" fill="#a9b4cf" ${sans} font-size="12">${label}</text>
        <rect x="880" y="${Number(y) + 14}" width="186" height="12" rx="6" fill="#1a2338"/>
        <rect x="880" y="${Number(y) + 14}" width="${w}" height="12" rx="6" fill="${color}"/>`,
      )
      .join('')}
    <rect x="880" y="720" width="186" height="40" rx="12" fill="#1a2338"/>
    <text x="904" y="745" fill="#c9f45c" ${sans} font-size="12" font-weight="700">View full report →</text>
    <rect x="330" y="802" width="506" height="1" fill="#26314d"/>
    <circle cx="348" cy="800" r="5" fill="#c9f45c"/>
    `,
  ),
);

const mobileApp = make(
  'mobile-app',
  'Pulse Mobile App',
  'Product',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="ma-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dfe9ff"/><stop offset=".55" stop-color="#f4e9ff"/><stop offset="1" stop-color="#ffe9d6"/></linearGradient>
      <linearGradient id="ma-phone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#13182b"/><stop offset="1" stop-color="#0b0e1a"/></linearGradient>
      <linearGradient id="ma-screen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1d2542"/><stop offset="1" stop-color="#121831"/></linearGradient>
      <linearGradient id="ma-accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8b7dff"/><stop offset="1" stop-color="#4bd6c4"/></linearGradient>
      <linearGradient id="ma-card" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f1ecff"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#ma-bg)"/>
    <circle cx="200" cy="170" r="150" fill="#ffb86b" fill-opacity=".55"/>
    <circle cx="1040" cy="700" r="200" fill="#8b7dff" fill-opacity=".28"/>
    <circle cx="960" cy="170" r="80" fill="#4bd6c4" fill-opacity=".5"/>
    <path d="M80 700c160-110 310-90 430 30" stroke="#1a2140" stroke-width="3" stroke-dasharray="10 12" stroke-linecap="round"/>
    <g transform="rotate(-7 430 450)">
      <rect x="250" y="110" width="360" height="700" rx="54" fill="url(#ma-phone)"/>
      <rect x="264" y="124" width="332" height="672" rx="42" fill="url(#ma-screen)"/>
      <rect x="376" y="140" width="108" height="24" rx="12" fill="#070a14"/>
      <text x="292" y="212" fill="#a9b4cf" ${sans} font-size="15">Good morning,</text>
      <text x="292" y="244" fill="#fff" ${sans} font-size="26" font-weight="700">Maya</text>
      <circle cx="552" cy="224" r="22" fill="#ffb86b"/>
      <rect x="290" y="274" width="280" height="148" rx="24" fill="url(#ma-accent)"/>
      <text x="314" y="310" fill="#fff" fill-opacity=".82" ${sans} font-size="13">Monthly focus</text>
      <text x="314" y="352" fill="#fff" ${sans} font-size="38" font-weight="700">32h 40m</text>
      <rect x="314" y="374" width="180" height="8" rx="4" fill="#fff" fill-opacity=".3"/>
      <rect x="314" y="374" width="126" height="8" rx="4" fill="#fff"/>
      <text x="290" y="466" fill="#fff" ${sans} font-size="16" font-weight="700">Today</text>
      ${[
        [490, '#c9f45c', 'Deep work', '2h 00m'],
        [568, '#ffb86b', 'Design review', '45m'],
        [646, '#62d8c9', 'Inbox zero', '30m'],
      ]
        .map(
          ([y, color, title, time]) => `
          <rect x="290" y="${y}" width="280" height="62" rx="18" fill="#18203a"/>
          <circle cx="324" cy="${Number(y) + 31}" r="16" fill="${color}"/>
          <text x="354" y="${Number(y) + 28}" fill="#fff" ${sans} font-size="14" font-weight="600">${title}</text>
          <text x="354" y="${Number(y) + 46}" fill="#8e9ab8" ${sans} font-size="11">${time}</text>
          <circle cx="540" cy="${Number(y) + 31}" r="10" stroke="#4a5674" stroke-width="2"/>`,
        )
        .join('')}
      <rect x="370" y="752" width="120" height="6" rx="3" fill="#fff" fill-opacity=".4"/>
    </g>
    <g transform="rotate(8 810 470)">
      <rect x="630" y="160" width="350" height="650" rx="52" fill="url(#ma-card)" stroke="#fff" stroke-width="3"/>
      <rect x="644" y="174" width="322" height="622" rx="40" fill="#fffdfb"/>
      <rect x="750" y="190" width="110" height="22" rx="11" fill="#171b2c"/>
      <text x="674" y="270" fill="#171b2c" ${sans} font-size="24" font-weight="700">Weekly rhythm</text>
      <text x="674" y="296" fill="#7e88a2" ${sans} font-size="13">4 of 5 goals on track</text>
      <circle cx="880" cy="300" r="42" fill="none" stroke="#ece6fb" stroke-width="10"/>
      <path d="M880 258a42 42 0 0 1 36 63" stroke="#8b7dff" stroke-width="10" stroke-linecap="round"/>
      <text x="866" y="306" fill="#171b2c" ${sans} font-size="16" font-weight="700">82%</text>
      ${[
        [366, 58, '#8b7dff', 'Mon'],
        [434, 92, '#c9f45c', 'Tue'],
        [502, 70, '#ffb86b', 'Wed'],
        [570, 116, '#62d8c9', 'Thu'],
        [638, 84, '#ff8fb1', 'Fri'],
        [706, 46, '#8b7dff', 'Sat'],
      ]
        .map(
          ([y, w, color, day]) => `
          <text x="674" y="${Number(y) + 14}" fill="#7e88a2" ${sans} font-size="12">${day}</text>
          <rect x="712" y="${y}" width="220" height="20" rx="10" fill="#f2eef9"/>
          <rect x="712" y="${y}" width="${w}" height="20" rx="10" fill="${color}"/>`,
        )
        .join('')}
      <rect x="674" y="742" width="260" height="42" rx="21" fill="#171b2c"/>
      <text x="748" y="768" fill="#fff" ${sans} font-size="14" font-weight="700">Plan my week</text>
    </g>
    `,
  ),
);

const workspace = make(
  'workspace',
  'Design Workspace',
  'Product',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="ws-wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#eaf1fb"/><stop offset="1" stop-color="#dbe7f7"/></linearGradient>
      <linearGradient id="ws-desk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f1c9a5"/><stop offset="1" stop-color="#d9a476"/></linearGradient>
      <linearGradient id="ws-screen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1b2444"/><stop offset="1" stop-color="#2b1f55"/></linearGradient>
      <linearGradient id="ws-glow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8b7dff"/><stop offset="1" stop-color="#4bd6c4"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#ws-wall)"/>
    <rect x="0" y="630" width="1200" height="270" fill="url(#ws-desk)"/>
    <rect x="0" y="630" width="1200" height="16" fill="#c08e63" fill-opacity=".55"/>
    <rect x="100" y="90" width="250" height="320" rx="16" fill="#fff" stroke="#b9cbe4" stroke-width="3"/>
    <rect x="124" y="114" width="202" height="180" rx="8" fill="#ffd447"/>
    <circle cx="225" cy="204" r="54" fill="#ff6b3d"/>
    <path d="M150 294l70-70 52 44 34-30 40 56z" fill="#1f5eff" fill-opacity=".85"/>
    <rect x="124" y="318" width="140" height="12" rx="6" fill="#c7d6ea"/>
    <rect x="124" y="342" width="92" height="12" rx="6" fill="#dbe6f3"/>
    <rect x="124" y="366" width="112" height="12" rx="6" fill="#dbe6f3"/>
    <rect x="820" y="150" width="250" height="180" rx="18" fill="#fff" stroke="#b9cbe4" stroke-width="3"/>
    <rect x="844" y="174" width="92" height="132" rx="10" fill="#d9f2ff"/>
    <circle cx="890" cy="228" r="26" fill="#4bd6c4"/>
    <rect x="956" y="178" width="88" height="12" rx="6" fill="#1c2a45"/>
    <rect x="956" y="202" width="68" height="9" rx="4.5" fill="#b9cbe4"/>
    <rect x="956" y="222" width="78" height="9" rx="4.5" fill="#b9cbe4"/>
    <rect x="956" y="256" width="88" height="28" rx="14" fill="#1f5eff"/>
    <rect x="420" y="250" width="430" height="290" rx="20" fill="#10162c"/>
    <rect x="434" y="264" width="402" height="246" rx="10" fill="url(#ws-screen)"/>
    <circle cx="464" cy="292" r="7" fill="#ff6b6b"/>
    <circle cx="486" cy="292" r="7" fill="#ffd447"/>
    <circle cx="508" cy="292" r="7" fill="#4bd6c4"/>
    <rect x="462" y="326" width="150" height="18" rx="9" fill="#fff" fill-opacity=".92"/>
    <rect x="462" y="358" width="210" height="11" rx="5.5" fill="#fff" fill-opacity=".35"/>
    <rect x="462" y="380" width="170" height="11" rx="5.5" fill="#fff" fill-opacity=".25"/>
    <rect x="462" y="420" width="118" height="38" rx="19" fill="url(#ws-glow)"/>
    <rect x="490" y="436" width="62" height="7" rx="3.5" fill="#fff"/>
    <rect x="640" y="330" width="164" height="142" rx="16" fill="#fff" fill-opacity=".1"/>
    <circle cx="690" cy="380" r="30" fill="#ffb86b"/>
    <rect x="660" y="428" width="120" height="10" rx="5" fill="#fff" fill-opacity=".5"/>
    <rect x="660" y="446" width="82" height="8" rx="4" fill="#fff" fill-opacity=".3"/>
    <rect x="540" y="540" width="24" height="64" fill="#0d1326"/>
    <rect x="450" y="598" width="370" height="28" rx="14" fill="#0d1326"/>
    <rect x="430" y="626" width="410" height="20" rx="8" fill="#f4f7fb"/>
    <rect x="460" y="630" width="340" height="12" rx="6" fill="#c9d6e8"/>
    <rect x="760" y="652" width="58" height="44" rx="12" fill="#fff" stroke="#c9d6e8" stroke-width="2"/>
    <circle cx="330" cy="640" r="30" fill="#1f5eff"/>
    <rect x="290" y="654" width="80" height="70" rx="12" fill="#fff"/>
    <path d="M330 650v40" stroke="#dbe6f3" stroke-width="3"/>
    <rect x="900" y="560" width="84" height="92" rx="14" fill="#fff"/>
    <path d="M942 560v-50" stroke="#2e6b4f" stroke-width="5"/>
    <path d="M942 530c-40-12-54-42-46-72 32 4 54 28 46 72z" fill="#3b8c67"/>
    <path d="M942 542c38-8 56-36 50-66-30 2-56 24-50 66z" fill="#57b586"/>
    <path d="M942 514c-14-30-4-62 22-78 18 26 12 58-22 78z" fill="#2e6b4f"/>
    <circle cx="1010" cy="618" r="18" fill="#ffd447"/>
    <rect x="1000" y="618" width="20" height="34" rx="10" fill="#ffd447"/>
    <path d="M960 620c30-24 56-24 82 0" stroke="#c08e63" stroke-width="6" stroke-linecap="round"/>
    `,
  ),
);

/* ------------------------------------------------------------------ */
/* Architecture                                                        */
/* ------------------------------------------------------------------ */

const arch = make(
  'arch',
  'Arched Pavilion',
  'Architecture',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="ar-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6e8d6"/><stop offset="1" stop-color="#e7c9ab"/></linearGradient>
      <linearGradient id="ar-wall" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c86b45"/><stop offset="1" stop-color="#9c4a2c"/></linearGradient>
      <linearGradient id="ar-floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d9b18d"/><stop offset="1" stop-color="#b9865d"/></linearGradient>
      <linearGradient id="ar-glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#24453f"/><stop offset="1" stop-color="#3f6b5f"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#ar-sky)"/>
    <circle cx="870" cy="210" r="112" fill="#f4b25e"/>
    <circle cx="870" cy="210" r="160" stroke="#f4b25e" stroke-opacity=".35" stroke-width="2"/>
    <rect x="0" y="700" width="1200" height="200" fill="url(#ar-floor)"/>
    <rect x="90" y="310" width="1020" height="430" fill="url(#ar-wall)"/>
    <rect x="90" y="310" width="1020" height="26" fill="#e9c9a8"/>
    <path d="M170 740V480a150 150 0 0 1 300 0v260z" fill="url(#ar-glass)"/>
    <path d="M170 740V480a150 150 0 0 1 300 0v260z" stroke="#e9c9a8" stroke-width="14"/>
    <path d="M230 740V480a90 90 0 0 1 180 0v260z" fill="#f1d9be" fill-opacity=".22"/>
    <path d="M560 740V420a190 190 0 0 1 380 0v320z" fill="#f4e5d2"/>
    <path d="M606 740V432a144 144 0 0 1 288 0v308z" fill="#b75d3a"/>
    <path d="M660 740V470a90 90 0 0 1 180 0v270z" fill="#1f3a35"/>
    <path d="M670 740V478a80 80 0 0 1 160 0v262z" fill="#e5b98c" fill-opacity=".35"/>
    <rect x="600" y="738" width="300" height="18" rx="4" fill="#8f4227"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${640 + i * 62}" y="756" width="62" height="${14 + i * 10}" fill="#c89a72"/>`).join('')}
    <rect x="1000" y="430" width="66" height="310" fill="#e7c6a4" fill-opacity=".28"/>
    <circle cx="1062" cy="590" r="48" fill="#1f4d3e"/>
    <rect x="1058" y="590" width="8" height="150" fill="#1f4d3e"/>
    <path d="M300 250c34-40 80-46 116-20" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
    <path d="M336 280c24-26 54-30 80-16" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="600" cy="770" rx="420" ry="22" fill="#7d4d2e" fill-opacity=".28"/>
    `,
  ),
);

const interior = make(
  'interior',
  'Sunlit Interior',
  'Architecture',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="in-wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0e4d3"/><stop offset="1" stop-color="#e3d0b9"/></linearGradient>
      <linearGradient id="in-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f9d9a8"/><stop offset="1" stop-color="#f1b47c"/></linearGradient>
      <linearGradient id="in-floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c99a70"/><stop offset="1" stop-color="#a9764f"/></linearGradient>
      <linearGradient id="in-sofa" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2f6b5b"/><stop offset="1" stop-color="#1e4a3e"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#in-wall)"/>
    <rect x="0" y="660" width="1200" height="240" fill="url(#in-floor)"/>
    <path d="M0 660h1200v18H0z" fill="#8d6242" fill-opacity=".5"/>
    <path d="M120 120h430v470H120z" fill="url(#in-sky)"/>
    <circle cx="430" cy="270" r="74" fill="#fff1d6"/>
    <path d="M120 430c90-70 180-70 270-10s130 50 160 20v150H120z" fill="#c98a5a" fill-opacity=".6"/>
    <path d="M120 470c100-40 200-30 300 40l130 80H120z" fill="#a86c46" fill-opacity=".55"/>
    <rect x="120" y="120" width="430" height="470" stroke="#fbf4ea" stroke-width="16"/>
    <path d="M335 120v470M120 355h430" stroke="#fbf4ea" stroke-width="10"/>
    <rect x="95" y="590" width="480" height="24" rx="6" fill="#fbf4ea"/>
    <path d="M210 120l180 500h210L420 120z" fill="#ffe9c4" fill-opacity=".24"/>
    <path d="M650 200h260v460H650z" fill="#1e4a3e"/>
    <path d="M650 660V380a130 130 0 0 1 260 0v280z" fill="#173b32"/>
    <path d="M688 660V400a92 92 0 0 1 184 0v260z" fill="#2a5d50"/>
    <circle cx="810" cy="540" r="7" fill="#e9b44c"/>
    <rect x="240" y="540" width="580" height="150" rx="34" fill="url(#in-sofa)"/>
    <rect x="210" y="590" width="640" height="130" rx="30" fill="#2f6b5b"/>
    <rect x="250" y="512" width="270" height="120" rx="28" fill="#3a7a68"/>
    <rect x="530" y="512" width="270" height="120" rx="28" fill="#3a7a68"/>
    <rect x="300" y="540" width="120" height="86" rx="18" fill="#e9b44c"/>
    <rect x="660" y="540" width="110" height="86" rx="18" fill="#c86b45"/>
    <rect x="240" y="710" width="580" height="24" rx="10" fill="#173b32"/>
    <rect x="250" y="734" width="18" height="46" fill="#5b3a24"/>
    <rect x="792" y="734" width="18" height="46" fill="#5b3a24"/>
    <ellipse cx="590" cy="790" rx="340" ry="40" fill="#d9b18d"/>
    <ellipse cx="590" cy="790" rx="280" ry="28" fill="#e9c9a8"/>
    <rect x="960" y="500" width="120" height="200" rx="10" fill="#fbf4ea"/>
    <rect x="978" y="520" width="84" height="160" rx="4" fill="#e8d6c0"/>
    <path d="M1020 500c-50-60-20-140 20-170 30 44 34 124-20 170z" fill="#2f6b5b"/>
    <path d="M1020 500c40-50 100-50 140-24-30 36-88 54-140 24z" fill="#3a7a68"/>
    <path d="M1020 500c-44-20-66-72-58-120 40 18 68 68 58 120z" fill="#1e4a3e"/>
    <path d="M1020 470v230" stroke="#6b4a2f" stroke-width="6"/>
    <rect x="990" y="690" width="60" height="46" rx="8" fill="#c86b45"/>
    <path d="M560 140v110" stroke="#2b2118" stroke-width="4"/>
    <path d="M520 250h80l-18 52h-44z" fill="#e9b44c"/>
    <ellipse cx="560" cy="304" rx="22" ry="6" fill="#fff1d6"/>
    `,
  ),
);

const city = make(
  'city',
  'Dusk Skyline',
  'Architecture',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="ci-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1a2347"/><stop offset=".5" stop-color="#6f4c7a"/><stop offset="1" stop-color="#f2a16b"/></linearGradient>
      <linearGradient id="ci-b1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#222b4d"/><stop offset="1" stop-color="#11162c"/></linearGradient>
      <linearGradient id="ci-b2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3a2f5a"/><stop offset="1" stop-color="#1b1934"/></linearGradient>
      <linearGradient id="ci-b3" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#141a32"/><stop offset="1" stop-color="#090c18"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#ci-sky)"/>
    <circle cx="860" cy="440" r="150" fill="#ffd08a" fill-opacity=".9"/>
    <circle cx="860" cy="440" r="220" fill="#ffd08a" fill-opacity=".15"/>
    ${[[140, 130], [300, 90], [520, 160], [1020, 120], [1110, 230], [690, 80], [420, 220]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.5 : 3.5}" fill="#fff" fill-opacity=".7"/>`).join('')}
    <path d="M0 640c180-40 360-40 540 0s380 30 660-30v290H0z" fill="#3b2c56" fill-opacity=".7"/>
    <rect x="60" y="500" width="170" height="400" fill="url(#ci-b2)"/>
    <rect x="250" y="340" width="190" height="560" fill="url(#ci-b1)"/>
    <rect x="460" y="450" width="150" height="450" fill="url(#ci-b2)"/>
    <rect x="630" y="250" width="210" height="650" fill="url(#ci-b1)"/>
    <path d="M630 250l105-100 105 100z" fill="#2a3358"/>
    <rect x="858" y="420" width="140" height="480" fill="url(#ci-b2)"/>
    <rect x="1010" y="520" width="150" height="380" fill="url(#ci-b1)"/>
    ${[
      [278, 372, 5, 14], [330, 372, 5, 14], [382, 372, 5, 14],
      [278, 420, 5, 14], [330, 420, 5, 14], [382, 420, 5, 14],
      [278, 468, 5, 14], [382, 468, 5, 14],
      [658, 300, 6, 16], [708, 300, 6, 16], [758, 300, 6, 16],
      [658, 356, 6, 16], [758, 356, 6, 16],
      [658, 412, 6, 16], [708, 412, 6, 16], [758, 412, 6, 16],
      [658, 468, 6, 16], [708, 468, 6, 16],
      [90, 540, 5, 14], [140, 540, 5, 14], [190, 540, 5, 14],
      [90, 590, 5, 14], [190, 590, 5, 14],
      [490, 490, 5, 14], [540, 490, 5, 14], [490, 544, 5, 14],
      [890, 460, 5, 14], [940, 460, 5, 14], [890, 514, 5, 14],
      [1040, 560, 5, 14], [1090, 560, 5, 14], [1040, 614, 5, 14],
    ]
      .map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${i % 3 === 0 ? '#ffd08a' : '#ffb86b'}" fill-opacity="${i % 3 === 0 ? '.95' : '.65'}"/>`)
      .join('')}
    <rect x="0" y="840" width="1200" height="60" fill="#090c18"/>
    <rect x="630" y="250" width="210" height="6" fill="#ffb86b" fill-opacity=".8"/>
    `,
  ),
);

/* ------------------------------------------------------------------ */
/* Food & mood                                                         */
/* ------------------------------------------------------------------ */

const cafe = make(
  'cafe',
  'Corner Café',
  'Food & Mood',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="cf-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#12261f"/><stop offset="1" stop-color="#1d3a2e"/></linearGradient>
      <linearGradient id="cf-window" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6c77a"/><stop offset="1" stop-color="#e98a55"/></linearGradient>
      <linearGradient id="cf-table" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c98b56"/><stop offset="1" stop-color="#9c6238"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#cf-bg)"/>
    <path d="M690 120h340v430H690z" fill="url(#cf-window)"/>
    <path d="M690 560V380a170 170 0 0 1 340 0v180z" fill="#f1b46f"/>
    <path d="M690 560V380a170 170 0 0 1 340 0v180z" stroke="#f8e3c1" stroke-width="18"/>
    <path d="M860 210v350M690 390h340" stroke="#f8e3c1" stroke-width="10"/>
    <circle cx="990" cy="280" r="64" fill="#fff1cf" fill-opacity=".75"/>
    <path d="M690 560h340v28H690z" fill="#f8e3c1"/>
    <rect x="0" y="640" width="1200" height="260" fill="url(#cf-table)"/>
    <rect x="0" y="640" width="1200" height="14" fill="#e3b07b" fill-opacity=".55"/>
    <ellipse cx="520" cy="720" rx="270" ry="60" fill="#6f4324" fill-opacity=".45"/>
    <ellipse cx="520" cy="700" rx="250" ry="54" fill="#f7ead6"/>
    <ellipse cx="520" cy="692" rx="190" ry="38" fill="#e9d6bc"/>
    <path d="M380 470h260v150c0 62-50 104-130 104s-130-42-130-104z" fill="#fbf3e6"/>
    <path d="M380 470h260v40H380z" fill="#eadbc5"/>
    <path d="M640 520h56c50 0 50 100 0 100h-56" stroke="#fbf3e6" stroke-width="26" stroke-linecap="round"/>
    <ellipse cx="510" cy="496" rx="112" ry="28" fill="#6b3e22"/>
    <ellipse cx="510" cy="492" rx="94" ry="20" fill="#c98b56"/>
    <path d="M470 490c18-22 46-22 64 0-18 16-46 16-64 0z" fill="#f7ead6"/>
    <path d="M450 430c-18-36 18-52 0-88M510 420c-18-36 18-52 0-88M570 430c-18-36 18-52 0-88" stroke="#f7ead6" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>
    <path d="M790 620c50-40 150-40 200 0 22 18 26 50 6 72H784c-20-22-16-54 6-72z" fill="#e2a45b"/>
    <path d="M820 640c40-24 100-24 140 0M840 668c30-16 74-16 104 0" stroke="#b97436" stroke-width="8" stroke-linecap="round"/>
    <path d="M870 590c0-24 18-36 34-40" stroke="#7d4a22" stroke-width="7" stroke-linecap="round"/>
    <rect x="150" y="410" width="130" height="180" rx="12" fill="#f3e5cf"/>
    <path d="M215 410c-56-70-24-164 20-200 36 50 40 146-20 200z" fill="#3a7a5f"/>
    <path d="M215 410c50-60 122-60 166-24-38 44-106 62-166 24z" fill="#57a37f"/>
    <path d="M215 410c-52-24-78-86-68-142 48 22 82 82 68 142z" fill="#2a5f49"/>
    <path d="M215 380v210" stroke="#c98b56" stroke-width="8"/>
    <rect x="90" y="580" width="250" height="60" rx="10" fill="#e9b44c"/>
    <rect x="90" y="580" width="250" height="16" rx="8" fill="#f6d384"/>
    <text x="142" y="622" fill="#3a2617" ${sans} font-size="24" font-weight="700" letter-spacing="3">EMBER &amp; OAK</text>
    `,
  ),
);

const dish = make(
  'dish',
  'Seasonal Plate',
  'Food & Mood',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="di-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d98a63"/><stop offset="1" stop-color="#b85f3f"/></linearGradient>
      <radialGradient id="di-plate" cx=".42" cy=".38" r=".7"><stop stop-color="#fffdf8"/><stop offset="1" stop-color="#eadbc8"/></radialGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#di-bg)"/>
    <path d="M0 0h1200v900H0z" fill="#000" fill-opacity=".08"/>
    <rect x="110" y="90" width="300" height="420" rx="20" fill="#f3e5cf" transform="rotate(-8 260 300)"/>
    <rect x="140" y="120" width="240" height="360" rx="8" fill="none" stroke="#d9c3a4" stroke-width="3" transform="rotate(-8 260 300)"/>
    <text x="178" y="290" fill="#4b2d1d" ${sans} font-size="34" font-weight="700" transform="rotate(-8 260 300)">Seasonal</text>
    <text x="178" y="334" fill="#4b2d1d" ${sans} font-size="34" font-weight="700" transform="rotate(-8 260 300)">plate</text>
    <text x="180" y="382" fill="#8a654f" ${sans} font-size="16" transform="rotate(-8 260 300)">heirloom tomato · basil</text>
    <text x="180" y="410" fill="#8a654f" ${sans} font-size="16" transform="rotate(-8 260 300)">charred lemon · olive oil</text>
    <circle cx="640" cy="470" r="310" fill="#000" fill-opacity=".18"/>
    <circle cx="640" cy="450" r="310" fill="url(#di-plate)"/>
    <circle cx="640" cy="450" r="250" fill="none" stroke="#e3d2bd" stroke-width="4"/>
    <path d="M490 470c40-110 180-150 280-70 30 24 50 62 48 102-70 46-230 46-328-32z" fill="#f2a36b"/>
    <path d="M520 450c60-60 150-70 230-20" stroke="#ffd1ad" stroke-width="12" stroke-linecap="round"/>
    <circle cx="560" cy="390" r="42" fill="#d94b3a"/>
    <circle cx="650" cy="360" r="34" fill="#e9673e"/>
    <circle cx="720" cy="410" r="28" fill="#f4b63f"/>
    <path d="M460 520c50 30 100 36 150 20s90-50 110-86c26 54 16 120-30 160-60 50-170 46-230-94z" fill="#3f7a4d"/>
    <path d="M560 520c26-36 60-60 100-72M600 570c20-44 48-76 90-100M500 500c10-30 26-54 50-72" stroke="#2a5a38" stroke-width="8" stroke-linecap="round"/>
    <circle cx="810" cy="480" r="24" fill="#ffe08a"/>
    <circle cx="460" cy="430" r="12" fill="#ffe08a"/>
    <circle cx="620" cy="610" r="9" fill="#f7e5c8"/>
    <circle cx="730" cy="600" r="7" fill="#f7e5c8"/>
    <circle cx="540" cy="350" r="6" fill="#f7e5c8"/>
    <path d="M900 180l30 200M960 160l18 210" stroke="#f0d6b8" stroke-width="12" stroke-linecap="round"/>
    <path d="M900 180v-40M960 160v-40" stroke="#f0d6b8" stroke-width="16" stroke-linecap="round"/>
    <path d="M110 770c120-60 230-60 340 0s240 60 380 0 250-40 360 20" stroke="#f3e5cf" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>
    `,
  ),
);

const pastry = make(
  'pastry',
  'Morning Pastry',
  'Food & Mood',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="pa-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5e6d0"/><stop offset="1" stop-color="#e7c9a2"/></linearGradient>
      <linearGradient id="pa-cr" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2b65c"/><stop offset="1" stop-color="#c9772c"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#pa-bg)"/>
    <path d="M0 0h520l-90 900H0z" fill="#d9a678" fill-opacity=".4"/>
    <ellipse cx="600" cy="640" rx="430" ry="150" fill="#c69a70" fill-opacity=".35"/>
    <path d="M200 560c40-230 310-390 560-340 140 28 250 120 270 240 16 100-80 170-250 176-170 6-390 26-580-76z" fill="#fbf4e6"/>
    <path d="M200 560c40-230 310-390 560-340 140 28 250 120 270 240" stroke="#e6d6bd" stroke-width="6" stroke-linecap="round"/>
    <g transform="rotate(-8 620 500)">
      <path d="M280 560c20-150 170-290 350-300 130-8 240 60 270 160 22 74-28 150-130 190-160 64-380 50-490-50z" fill="url(#pa-cr)"/>
      <path d="M330 500c60-96 164-160 272-172 108-12 194 26 232 98" stroke="#ffd58a" stroke-width="22" stroke-linecap="round" stroke-opacity=".8"/>
      <path d="M330 540c54-72 140-120 232-130 94-10 174 22 218 86" stroke="#9f5a20" stroke-width="10" stroke-linecap="round" stroke-opacity=".6"/>
      <path d="M400 574c40-54 104-90 172-98 70-8 132 14 170 62" stroke="#9f5a20" stroke-width="10" stroke-linecap="round" stroke-opacity=".6"/>
      <path d="M470 590c30-36 74-58 120-62 46-4 90 10 118 42" stroke="#9f5a20" stroke-width="9" stroke-linecap="round" stroke-opacity=".6"/>
      <path d="M390 450l54-40M470 408l52-34M560 384l48-28M654 374l44-20" stroke="#ffd58a" stroke-width="8" stroke-linecap="round" stroke-opacity=".75"/>
      <path d="M300 520c-6 38 12 66 46 84" stroke="#9f5a20" stroke-width="10" stroke-linecap="round" stroke-opacity=".5"/>
      <path d="M910 430c14 30 10 64-10 92" stroke="#9f5a20" stroke-width="10" stroke-linecap="round" stroke-opacity=".5"/>
    </g>
    <circle cx="980" cy="690" r="62" fill="#fffdf8"/>
    <circle cx="980" cy="690" r="44" fill="#6b3e22"/>
    <path d="M948 680c22-16 42-16 64 0-22 14-42 14-64 0z" fill="#f7ead6"/>
    <path d="M160 160c60-40 130-40 190 0" stroke="#b9855a" stroke-width="4" stroke-linecap="round" stroke-opacity=".6"/>
    <path d="M180 190c50-30 100-30 150 0" stroke="#b9855a" stroke-width="4" stroke-linecap="round" stroke-opacity=".4"/>
    <g fill="#7d4a22" fill-opacity=".55">
      <ellipse cx="1020" cy="240" rx="16" ry="11" transform="rotate(-24 1020 240)"/>
      <ellipse cx="1060" cy="270" rx="16" ry="11" transform="rotate(18 1060 270)"/>
      <ellipse cx="990" cy="290" rx="16" ry="11" transform="rotate(34 990 290)"/>
    </g>
    `,
  ),
);

const coffee = make(
  'coffee',
  'Latte Art',
  'Food & Mood',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="co-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17342b"/><stop offset="1" stop-color="#0e221c"/></linearGradient>
      <linearGradient id="co-cup" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbf4e8"/><stop offset="1" stop-color="#e4d2b8"/></linearGradient>
      <radialGradient id="co-crema" cx=".45" cy=".4" r=".65"><stop stop-color="#c98a56"/><stop offset="1" stop-color="#8e552c"/></radialGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#co-bg)"/>
    <circle cx="990" cy="160" r="210" fill="#e9b44c" fill-opacity=".16"/>
    <circle cx="990" cy="160" r="140" fill="#e9b44c" fill-opacity=".2"/>
    <ellipse cx="600" cy="730" rx="360" ry="86" fill="#081510" fill-opacity=".6"/>
    <ellipse cx="600" cy="690" rx="320" ry="76" fill="#f3e5cf"/>
    <ellipse cx="600" cy="682" rx="270" ry="58" fill="#dfc9a8"/>
    <path d="M370 370h460v190c0 108-84 170-230 170s-230-62-230-170z" fill="url(#co-cup)"/>
    <path d="M370 370h460v44H370z" fill="#fffaf0"/>
    <path d="M830 430h70c84 0 84 150 0 150h-70" stroke="#f3e5cf" stroke-width="36" stroke-linecap="round"/>
    <ellipse cx="600" cy="390" rx="212" ry="54" fill="#fffaf0"/>
    <ellipse cx="600" cy="388" rx="188" ry="44" fill="url(#co-crema)"/>
    <path d="M600 360c-44 14-78 36-78 54 0 14 34 18 78-8 44 26 78 22 78 8 0-18-34-40-78-54z" fill="#f7ead6"/>
    <path d="M600 372c-26 10-46 26-46 40 0 8 20 10 46-4 26 14 46 12 46 4 0-14-20-30-46-40z" fill="#c98a56" fill-opacity=".5"/>
    <path d="M600 386c-12 8-20 18-20 26 0 4 8 4 20-4 12 8 20 8 20 4 0-8-8-18-20-26z" fill="#f7ead6"/>
    <path d="M500 320c-26-46 26-66 0-116M600 306c-26-46 26-66 0-116M700 320c-26-46 26-66 0-116" stroke="#f7ead6" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/>
    <g fill="#7d4a22">
      <ellipse cx="220" cy="690" rx="28" ry="18" transform="rotate(-24 220 690)"/>
      <ellipse cx="280" cy="730" rx="28" ry="18" transform="rotate(18 280 730)"/>
      <ellipse cx="190" cy="750" rx="28" ry="18" transform="rotate(42 190 750)"/>
    </g>
    <path d="M120 220c90-60 180-60 270 0" stroke="#f7ead6" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
    <path d="M120 250c120-70 250-70 370 0" stroke="#f7ead6" stroke-opacity=".1" stroke-width="3" stroke-linecap="round"/>
    `,
  ),
);

const botanical = make(
  'botanical',
  'Botanical Study',
  'Food & Mood',
  1200,
  900,
  wrap(
    1200,
    900,
    `
    <defs>
      <linearGradient id="bo-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f2a21"/><stop offset="1" stop-color="#1d4637"/></linearGradient>
      <linearGradient id="bo-leaf1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6fbf8f"/><stop offset="1" stop-color="#2f7a58"/></linearGradient>
      <linearGradient id="bo-leaf2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a9d98a"/><stop offset="1" stop-color="#4a9468"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#bo-bg)"/>
    <circle cx="910" cy="230" r="150" fill="#e9b44c"/>
    <circle cx="910" cy="230" r="220" stroke="#e9b44c" stroke-opacity=".25" stroke-width="2"/>
    <path d="M260 900c30-260 120-460 300-640" stroke="#9fce8a" stroke-width="10" stroke-linecap="round"/>
    <path d="M560 260c-150-30-236-130-250-250 146 14 248 104 250 250z" fill="url(#bo-leaf1)"/>
    <path d="M560 260c40-150 150-220 280-220-40 140-144 214-280 220z" fill="url(#bo-leaf2)"/>
    <path d="M480 390c-170-10-280-90-320-210 160 0 282 74 320 210z" fill="url(#bo-leaf2)"/>
    <path d="M480 390c80-128 202-164 330-128-80 118-200 158-330 128z" fill="url(#bo-leaf1)"/>
    <path d="M390 570c-180 10-300-60-360-180 170-20 310 44 360 180z" fill="url(#bo-leaf1)"/>
    <path d="M390 570c90-130 220-150 344-96-100 110-224 130-344 96z" fill="url(#bo-leaf2)"/>
    <path d="M310 760c-140 10-250-36-310-130 140-26 264 26 310 130z" fill="url(#bo-leaf2)"/>
    <path d="M560 260l-250-250M560 260l280-220M480 390L160 180M480 390l330-128M390 570L30 390M390 570l344-96" stroke="#d9f2c4" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
    <path d="M770 900c-10-160 30-300 140-420" stroke="#9fce8a" stroke-width="8" stroke-linecap="round"/>
    <path d="M880 540c-120-40-180-130-170-240 110 40 176 130 170 240z" fill="url(#bo-leaf1)"/>
    <path d="M880 540c100-84 210-84 300-30-100 76-208 82-300 30z" fill="url(#bo-leaf2)"/>
    <path d="M830 720c-110-10-190-70-220-156 110 10 190 66 220 156z" fill="url(#bo-leaf2)"/>
    <path d="M830 720c90-74 190-84 280-44-82 70-182 84-280 44z" fill="url(#bo-leaf1)"/>
    <circle cx="1060" cy="640" r="26" fill="#e76f51"/>
    <circle cx="1080" cy="700" r="18" fill="#e9b44c"/>
    `,
  ),
);

/* ------------------------------------------------------------------ */
/* Stylized portrait avatars                                           */
/* ------------------------------------------------------------------ */

function portrait(
  id: string,
  name: string,
  bg: string,
  accent: string,
  skin: string,
  hair: string,
  top: string,
  variant: number,
): BuiltinAsset {
  const hairShapes = [
    // short textured
    `<path d="M272 360c-16-138 76-232 188-232 116 0 194 92 184 224-24-38-56-58-94-70-56-20-114-20-168 4-44 20-82 42-110 74z" fill="${hair}"/>`,
    // long bob
    `<path d="M262 390c-20-156 72-262 196-262 130 0 214 102 196 264-8 88-26 164-62 222l-64-30c22-54 28-112 22-178-64 12-140 6-206-26-22 40-34 90-38 150l-44-140z" fill="${hair}"/>`,
    // bun / top knot
    `<circle cx="470" cy="138" r="56" fill="${hair}"/><path d="M280 360c-10-128 72-218 180-218 112 0 192 92 184 222-42-42-92-62-152-66-74-6-142 14-212 62z" fill="${hair}"/>`,
    // curly volume
    `<g fill="${hair}"><circle cx="304" cy="268" r="66"/><circle cx="350" cy="196" r="68"/><circle cx="434" cy="160" r="70"/><circle cx="520" cy="182" r="68"/><circle cx="572" cy="252" r="62"/><circle cx="288" cy="350" r="48"/><circle cx="588" cy="336" r="46"/></g>`,
  ];
  const topShapes = [
    `<path d="M228 760c20-130 108-204 252-204s236 74 256 204v140H228z" fill="${top}"/><path d="M404 560c22 42 54 64 76 64s54-22 76-64" stroke="${accent}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    `<path d="M212 760c28-122 122-190 268-190s244 68 272 190v140H212z" fill="${top}"/><path d="M480 570v330" stroke="${accent}" stroke-width="8"/>`,
    `<path d="M220 760c24-132 112-202 260-202s240 70 260 202v140H220z" fill="${top}"/><path d="M330 640c60 42 132 62 210 56" stroke="${accent}" stroke-width="10" stroke-linecap="round" fill="none"/>`,
    `<path d="M214 760c26-128 118-196 266-196s244 68 266 196v140H214z" fill="${top}"/><path d="M380 590l100 90 100-90" stroke="${accent}" stroke-width="12" fill="none" stroke-linejoin="round"/>`,
  ];
  const svg = wrap(
    800,
    800,
    `
    <rect width="800" height="800" fill="${bg}"/>
    <circle cx="650" cy="150" r="150" fill="${accent}" fill-opacity=".55"/>
    <circle cx="120" cy="680" r="180" fill="${accent}" fill-opacity=".28"/>
    <path d="M0 700c160-60 300-60 440 0s250 40 360-20v120H0z" fill="#000" fill-opacity=".08"/>
    ${topShapes[variant % topShapes.length]}
    <rect x="420" y="452" width="120" height="150" rx="54" fill="${skin}"/>
    <path d="M420 520c36 24 84 24 120 0v82c-36 26-84 26-120 0z" fill="#000" fill-opacity=".12"/>
    <ellipse cx="480" cy="352" rx="146" ry="172" fill="${skin}"/>
    <circle cx="336" cy="372" r="24" fill="${skin}"/>
    <circle cx="624" cy="372" r="24" fill="${skin}"/>
    ${hairShapes[variant % hairShapes.length]}
    <ellipse cx="426" cy="372" rx="11" ry="14" fill="#1f1714"/>
    <ellipse cx="534" cy="372" rx="11" ry="14" fill="#1f1714"/>
    <path d="M408 338c14-10 30-10 44-2M508 336c14-8 30-8 44 2" stroke="#1f1714" stroke-width="7" stroke-linecap="round"/>
    <path d="M466 392c8 16 20 22 28 22" stroke="#1f1714" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>
    <path d="M436 440c28 20 60 20 88 0" stroke="#8c3b34" stroke-width="9" stroke-linecap="round"/>
    <circle cx="382" cy="418" r="20" fill="#e76f51" fill-opacity=".24"/>
    <circle cx="578" cy="418" r="20" fill="#e76f51" fill-opacity=".24"/>
    <circle cx="480" cy="330" r="300" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
    `,
  );
  return make(id, name, 'People', 800, 800, svg);
}

const portraits = [
  portrait('portrait-1', 'Maya — Portrait', '#dfe9ff', '#8b7dff', '#c98b62', '#231815', '#1f5eff', 0),
  portrait('portrait-2', 'Jonas — Portrait', '#f6e3cf', '#ff7a59', '#e8b58d', '#7a4a2a', '#1f4d3e', 1),
  portrait('portrait-3', 'Amara — Portrait', '#e8dcff', '#4bd6c4', '#7d4a2f', '#1b1310', '#ff6b3d', 2),
  portrait('portrait-4', 'Theo — Portrait', '#d9f2e6', '#ffd447', '#f0c7a4', '#b46a3c', '#8b7dff', 3),
];

export const BUILTIN_ASSETS: BuiltinAsset[] = [
  aurora,
  bloom,
  waves,
  meshCoral,
  dashboard,
  mobileApp,
  workspace,
  arch,
  interior,
  city,
  cafe,
  dish,
  pastry,
  coffee,
  botanical,
  ...portraits,
];

export const ASSET_MAP: Record<string, BuiltinAsset> = Object.fromEntries(
  BUILTIN_ASSETS.map((asset) => [asset.id, asset]),
);

export const ASSET_CATEGORIES: AssetCategory[] = ['Abstract', 'Product', 'Architecture', 'Food & Mood', 'People'];

/** Resolve an `asset:<id>` reference to its data URL. */
export function assetUrl(id: string): string {
  return ASSET_MAP[id]?.dataUrl ?? '';
}

/**
 * Resolve any image source stored on a block: built-in asset key, data URL,
 * or remote URL. Returns an empty string for missing/invalid sources.
 */
export function resolveImage(src: unknown): string {
  const value = typeof src === 'string' ? src.trim() : '';
  if (!value) return '';
  if (value.startsWith('asset:')) return assetUrl(value.slice(6));
  if (value.startsWith('data:image/')) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return '';
}

export function isBuiltinAsset(src: unknown): src is string {
  return typeof src === 'string' && src.startsWith('asset:');
}

export function builtinId(src: unknown): string | null {
  if (typeof src !== 'string' || !src.startsWith('asset:')) return null;
  const id = src.slice(6);
  return id in ASSET_MAP ? id : null;
}
