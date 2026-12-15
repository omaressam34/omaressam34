import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'profile/config.json'), 'utf8'));
const cardsDir = path.join(root, 'profile/cards');
await mkdir(cardsDir, { recursive: true });

const themes = {
  dark: { bg: '#140A0B', border: '#2E1A1C', text: '#FBF3EC', muted: '#A98F8B', empty: '#24100F', low: '#5A0D12', mid: '#9A1218', hot: '#E1141A', bright: '#FF5A5E' },
  light: { bg: '#FBF3EC', border: '#EAD3CC', text: '#1E0B0C', muted: '#7A5E5A', empty: '#F1E2DD', low: '#F7C6BF', mid: '#F08A80', hot: '#E1141A', bright: '#9A0B10' },
};
const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function wrapWords(value, maxLength, maxLines = 2) {
  const lines = [];
  let current = '';
  for (const word of value.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxLength - 1).trimEnd()}…`;
  return lines.slice(0, maxLines);
}
const base = (width, height, t, content) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${escape(config.name)} — contribution square profile card</title>
<style>
@keyframes appear { 0%,8% { opacity:0; transform:translateY(5px) } 18%,82% { opacity:1; transform:translateY(0) } 92%,100% { opacity:0; transform:translateY(-3px) } }
@keyframes glow { 0%,100% { opacity:.62 } 50% { opacity:1 } }
.card{fill:${t.bg};stroke:${t.border}} .txt{fill:${t.text}} .muted{fill:${t.muted}} .sq{fill:${t.empty}}
.pop{animation:appear 12s ease-in-out infinite; transform-box:fill-box; transform-origin:center}.glow{animation:glow 3s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.pop,.glow{animation:none;opacity:1;transform:none}}
</style>${content}</svg>`;

const patterns = {
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
};
function nameGrid(t) {
  const cells = [];
  let col = 0;
  for (const letter of config.shortName.toUpperCase()) {
    const pattern = patterns[letter];
    if (!pattern) { col += 6; continue; }
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) {
      const on = pattern[y][x] === '1';
      const shade = y < 2 ? t.bright : y < 5 ? t.hot : t.mid;
      cells.push(`<rect class="${on ? 'glow' : 'sq'}" x="${col * 16 + x * 14}" y="${y * 14}" width="10" height="10" rx="2" fill="${on ? shade : t.empty}" opacity="${on ? .92 : .72}" style="animation-delay:${((col + x + y) % 9) * 90}ms"/>`);
    }
    col += 6;
  }
  return cells.join('');
}

for (const [mode, t] of Object.entries(themes)) {
  const header = `<rect class="card" x="1" y="1" width="1278" height="278" rx="20"/>
<g transform="translate(36 34)">${Array.from({length: 9 * 9}, (_, i) => { const x=i%9,y=Math.floor(i/9),on=(x>1&&x<7&&y>1&&y<7&&(x+y)%3!==0)||((x===4||y===4)&&x>0&&y<8); const colors=[t.low,t.mid,t.hot,t.bright]; return `<rect class="${on?'pop':'sq'}" x="${x*17}" y="${y*17}" width="12" height="12" rx="3" fill="${on?colors[(x+2*y)%4]:t.empty}" style="animation-delay:${((x+y*9)%35)*35}ms"/>`; }).join('')}</g>
<text class="muted" x="226" y="62" font-family="monospace" font-size="15" letter-spacing="3">GITHUB / PROFILE</text>
<g transform="translate(226 91)">${nameGrid(t)}</g>
<text class="txt" x="226" y="226" font-family="Arial,sans-serif" font-size="24" font-weight="600">${escape(config.role)}</text>
<text class="muted" x="226" y="258" font-family="Arial,sans-serif" font-size="17">${escape(config.location)} · Building products, learning security</text>
<text class="muted" x="1195" y="250" text-anchor="end" font-family="monospace" font-size="13">01 / 04</text>`;
  await writeFile(path.join(cardsDir, `header-${mode}.svg`), base(1280, 280, t, header));

  const aboutRows = [
    ['01', 'building useful software products'],
    ['02', 'learning cloud security and IAM'],
    ['03', 'practicing responsible vulnerability research'],
    ['04', `based in ${config.location}`],
  ];
  const about = `<rect class="card" x="1" y="1" width="1278" height="226" rx="18"/>
<text class="muted" x="30" y="42" font-family="monospace" font-size="14" letter-spacing="2">ABOUT / CURRENTLY</text>
<path d="M42 70V193" stroke="${t.low}" stroke-width="3"/>
${aboutRows.map(([n,s],i)=>`<g class="pop" style="animation-delay:${i*180}ms"><rect x="33" y="${61+i*38}" width="18" height="18" rx="4" fill="${[t.low,t.mid,t.hot,t.bright][i]}"/><text class="muted" x="70" y="${77+i*38}" font-family="monospace" font-size="13">${n}</text><text class="txt" x="112" y="${78+i*38}" font-family="monospace" font-size="16">${escape(s)}</text></g>`).join('')}
<text class="muted" x="1240" y="205" text-anchor="end" font-family="monospace" font-size="12">02 / 04</text>`;
  await writeFile(path.join(cardsDir, `about-${mode}.svg`), base(1280, 228, t, about));

  const tiles = config.focus.map((label,i)=>`<g class="pop" style="animation-delay:${i*100}ms"><rect x="${30+(i%3)*405}" y="${70+Math.floor(i/3)*90}" width="42" height="42" rx="8" fill="${[t.low,t.mid,t.hot,t.bright][i%4]}"/><text class="txt" x="${87+(i%3)*405}" y="${97+Math.floor(i/3)*90}" font-family="monospace" font-size="15">${escape(label)}</text></g>`).join('');
  const focus = `<rect class="card" x="1" y="1" width="1278" height="250" rx="18"/><text class="muted" x="30" y="42" font-family="monospace" font-size="14" letter-spacing="2">FOCUS / TOOLBOX</text>${tiles}<text class="muted" x="1240" y="228" text-anchor="end" font-family="monospace" font-size="12">03 / 04</text>`;
  await writeFile(path.join(cardsDir, `focus-${mode}.svg`), base(1280, 252, t, focus));

  for (const [index, project] of config.projects.entries()) {
    const tags = project.focus.map((tag,i)=>`<g><rect x="${34+i*182}" y="164" width="${Math.min(172,Math.max(80,tag.length*8+22))}" height="27" rx="7" fill="${t.empty}"/><text class="muted" x="${46+i*182}" y="182" font-family="monospace" font-size="10">${escape(tag)}</text></g>`).join('');
    const [line1, line2 = ''] = wrapWords(project.description, 72);
    const card = `<rect class="card" x="1" y="1" width="628" height="224" rx="18"/><rect x="34" y="34" width="20" height="20" rx="5" fill="${[t.hot,t.bright,t.mid,t.low][index]}"/><text class="txt" x="70" y="52" font-family="Arial,sans-serif" font-size="23" font-weight="700">${escape(project.name)}</text><text class="muted" x="34" y="91" font-family="Arial,sans-serif" font-size="14">${escape(line1)}</text><text class="muted" x="34" y="112" font-family="Arial,sans-serif" font-size="14">${escape(line2)}</text>${tags}<text class="txt" x="34" y="207" font-family="monospace" font-size="12">OPEN PROJECT ↗</text><text class="muted" x="594" y="207" text-anchor="end" font-family="monospace" font-size="12">${String(index+1).padStart(2,'0')} / 04</text>`;
    await writeFile(path.join(cardsDir, `project-${index+1}-${mode}.svg`), base(630, 226, t, card));
  }
}

function picture(card, alt, width = 100) {
  return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${card}-dark.svg">\n  <img src="profile/cards/${card}-light.svg" alt="${escape(alt)}" width="${width}%">\n</picture>`;
}
const projectCells = config.projects.map((p,i)=>`<td width="50%"><a href="${escape(p.url)}">${picture(`project-${i+1}`, `${p.name}: ${p.description}`, 100)}</a></td>`);
const projectRows = [];
for (let i = 0; i < projectCells.length; i += 2) projectRows.push(`<tr>${projectCells.slice(i, i + 2).join('')}</tr>`);
const projectCards = `<table border="0" cellpadding="6" cellspacing="0" width="100%"><tbody>${projectRows.join('')}</tbody></table>`;
const links = config.links.map(x=>`[${x.label}](${x.url})`).join(' · ');
const readme = `<div align="center">\n\n${picture('header', `${config.name} — ${config.role}`, 100)}\n\n${links}\n\n</div>\n\n${picture('about', 'About Omar: building software, learning cloud security and IAM, responsible vulnerability research, based in Egypt', 100)}\n\n${picture('focus', `Focus areas: ${config.focus.join(', ')}`, 100)}\n\n## Selected Work\n\n${projectCards}\n\n## GitHub Activity\n\nSee GitHub's contribution graph and activity timeline below for live account activity.\n\n## Connect\n\n${links}\n\n---\n\n<sub>Building useful products, learning continuously, and securing systems responsibly.</sub>\n`;
await writeFile(path.join(root, 'README.md'), readme);
console.log('Rendered profile README and light/dark square SVG cards from profile/config.json.');
