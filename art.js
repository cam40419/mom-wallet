// Two-ink drawings in a shared 160 by 120 frame.
function illustration(id) {
  const face = (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M-9 -3v4M9 -3v4M-5 5q5 6 10 0"/></g>`;
  const wheel = (x) =>
    `<circle cx="${x}" cy="85" r="12" fill="currentColor"/><circle cx="${x}" cy="85" r="5" fill="var(--paper)"/>`;
  const art = {
    taco: `<path fill="currentColor" d="M28 81Q16 71 29 64Q21 49 40 49Q39 32 54 36Q61 16 75 31Q87 17 97 33Q116 27 115 46Q135 45 129 61L113 84Z"/>
 <path fill="var(--paper)" d="M21 87C18 53 64 25 86 45L79 88Z"/>
 <path d="M28 76q4-16 19-22M35 83l7-11"/>
 <path fill="var(--paper)" d="M44 89C43 20 140 22 139 87Q98 91 44 89Z"/>
 <path d="M60 72l2-2m5-12 1-1m49 8 2 1m-51 13 1 1m54-3h2M48 24l-5-8m-4 15-11-4"/>${face(92, 65)}`,
    hug: `<path fill="currentColor" d="M80 103C53 84 13 58 31 29Q50 4 80 36C104 0 142 26 129 55Q118 80 80 103Z"/>
 <g stroke="var(--paper)">${face(81, 48)}</g>
 <path fill="var(--paper)" d="M30 50Q6 83 64 85Q83 93 85 80Q98 70 79 68Q72 56 69 69Q34 72 30 50ZM130 49Q155 85 99 87Q86 89 88 80Q78 69 98 69Q104 56 108 68Q126 66 130 49Z"/>`,
    it: `<path fill="currentColor" d="M36 79L39 24Q39 19 46 19L121 21Q127 21 126 29L123 81Z"/>
 <path fill="var(--paper)" d="M46 28H118L115 72H44Z"/>
 <path d="M36 79L21 93Q20 99 32 99H129Q140 99 138 93L123 80ZM23 93H137M68 92l3-6h20l2 6M53 41l6-6m-4 12 10-11M135 30l8-7m-7 16 10-1"/>${face(82, 50)}`,
    car: `<path fill="currentColor" d="M21 83Q15 55 42 55L60 34Q78 29 99 35L116 54Q144 57 139 82Q90 86 21 83Z"/>
 <path fill="var(--paper)" d="M51 55L65 39H78V55ZM84 39H96L108 54H84Z"/>
 ${wheel(46)}${wheel(115)}<path stroke="var(--paper)" d="M87 62h6m33 3h7M26 66h5"/>
 <path d="M37 17q1 13 12 13-11 1-12 13-2-12-12-13 11-1 12-13ZM123 14q1 11 11 11-10 1-11 11-1-10-11-11 10-1 11-11Z"/>`,
    print: `<path fill="currentColor" d="M38 54L80 70V106L38 88Z"/>
 <path d="M38 54L80 39L122 55L80 70M122 55V89L80 106M85 77l31-12m-31 21 31-12m-31 21 31-12"/>
 <path fill="currentColor" d="M60 12h40v16H89L80 39 71 28H60Z"/><path d="M80 39v13l22 8M69 5h22M53 26l-8-4m62 5 8-5"/>`,
    day: `<circle cx="80" cy="60" r="31" fill="currentColor"/><g stroke="var(--paper)">${face(80, 59)}</g>
 ${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5} 80 60)" d="M80 21l${i % 2 ? 1 : -1} -${i % 2 ? 8 : 14}" stroke-width="4"/>`).join("")}`,
    movie: `<path fill="var(--paper)" d="M49 51Q34 42 46 34Q42 22 57 23Q63 10 74 21Q84 4 94 22Q112 15 110 31Q127 37 111 51ZM55 45Q55 30 68 36Q74 24 83 37Q97 29 102 46"/>
 <path fill="var(--paper)" d="M42 46H117L106 103H54Z"/>
 <path fill="currentColor" d="M51 47H62L69 102H63ZM75 47H85L84 102H76ZM98 47H109L98 102H91Z"/>
 <ellipse cx="80" cy="73" rx="24" ry="17" fill="var(--paper)"/>${face(80, 71)}`,
    wild: `<rect x="46" y="18" width="60" height="85" rx="6" fill="currentColor" transform="rotate(-12 76 60)"/>
 <g transform="rotate(17 86 60)"><rect x="56" y="16" width="60" height="88" rx="6" fill="var(--paper)"/>
 <path fill="currentColor" d="M86 36Q87 57 106 60Q88 62 86 83Q82 63 66 60Q84 56 86 36Z"/>
 <path d="M65 25v8m-4-4h8m38 57v8m-4-4h8"/></g>`,
  };
  return `<svg viewBox="0 0 160 120" aria-hidden="true" stroke="currentColor" stroke-width="3.3" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-5 80 60)">${art[id]}</g></svg>`;
}
