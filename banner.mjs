// Generates an animated waterfall banner (pure SVG + CSS, works in a GitHub README <img>).
import { writeFileSync } from 'node:fs';
const out = process.argv[2] || 'shortwave.svg';
const MC={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
// Stations: station ID, every public non-fork repo, then Erasmus+ and QSL. Same order and call signs as the receiver page.
const CUR={'comma-below':'CMB','drum-bun':'DRB','undercard-qloo':'UDC','murmuration':'MRM','nextjs-webhook-engine-lite':'HMC','serpentina-transfers':'SRP','danielbutnar.github.io':'PRT'};
const ORDER=Object.keys(CUR),SKIP=new Set(['danielbutnar','shortwave']);
const res=await fetch('https://api.github.com/users/danielbutnar/repos?per_page=100&type=owner',{headers:process.env.GITHUB_TOKEN?{authorization:'Bearer '+process.env.GITHUB_TOKEN}:{}});
if(!res.ok)throw new Error('GitHub API '+res.status);
const repos=(await res.json()).filter(r=>!r.fork&&!r.private&&!SKIP.has(r.name));
const rank=r=>{const i=ORDER.indexOf(r.name);return i<0?99:i};
repos.sort((a,b)=>rank(a)-rank(b)||String(b.pushed_at).localeCompare(String(a.pushed_at)));
const used=new Set(['YO3DB','AWU','QSL',...Object.values(CUR)]);
function callFor(n){const L=n.toUpperCase().replace(/[^A-Z0-9]/g,''),cons=L.replace(/[AEIOU0-9]/g,'');
  for(const c of [L[0]+cons.slice(1,3),L.slice(0,3),L[0]+cons.slice(-2),L[0]+L.slice(-2)])if(c&&c.length===3&&!used.has(c)){used.add(c);return c}
  for(let i=2;;i++){const c=L.slice(0,2)+i;if(!used.has(c)){used.add(c);return c}}}
const calls=['YO3DB',...repos.map(r=>CUR[r.name]||callFor(r.name)),'AWU','QSL'];
const S=calls.map((c,i)=>[Math.round((3.5+i*(27.6-3.5)/(calls.length-1))*10)/10,c]);
const W=1200,H=300,X0=24,X1=1176,TOP=24,BOT=228,U=4; // U px per morse unit
const fx=f=>X0+(f-2.5)/27*(X1-X0);
let seed=11;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
// static noise speckle
let noise='';for(let i=0;i<900;i++){const x=X0+r()*(X1-X0),y=TOP+r()*(BOT-TOP),o=(.08+r()*.22).toFixed(2);noise+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(1+r()*3).toFixed(0)}" height="2" fill="#2f7fa0" opacity="${o}"/>`}
// carriers: morse keyed as vertical dashes, two periods tall, scrolling down by one period
let car='';
S.forEach(([f,c],i)=>{
  const k=[];for(const ch of c){for(const d of MC[ch])k.push(...(d=='.'?[1]:[1,1,1]),0);k.push(0,0)}k.push(0,0,0,0);
  const P=k.length*U;let rects='';
  for(let rep=-1;rep<Math.ceil((BOT-TOP)/P)+1;rep++)k.forEach((v,j)=>{if(v){const y=TOP+rep*P+j*U;rects+=`<rect x="${(fx(f)-1.5).toFixed(1)}" y="${y}" width="3" height="${U}"/>`}});
  const dur=(P/40).toFixed(2);
  car+=`<g class="c" style="animation-duration:${dur}s;--p:${P}px">${rects}</g>`;
  car+=`<rect x="${(fx(f)-5).toFixed(1)}" y="${TOP}" width="10" height="${BOT-TOP}" fill="url(#glow)" opacity=".35"/>`;
});
let ticks='';for(let m=3;m<=29;m+=.5){const x=fx(m).toFixed(1),maj=m%1===0;ticks+=`<line x1="${x}" x2="${x}" y1="${BOT}" y2="${BOT+(maj?10:5)}" stroke="#141412" stroke-opacity="${maj?.9:.4}"/>`;if(maj&&m%2===1)ticks+=`<text x="${x}" y="${BOT+24}" class="n">${m}</text>`}
const labels=S.map(([f,c],i)=>`<text x="${fx(f).toFixed(1)}" y="${BOT+48}" class="l" style="animation-delay:${(i*1.25).toFixed(2)}s">${c}</text>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Daniel Butnar: a shortwave waterfall where every project is a station. Tune in at danielbutnar.github.io/shortwave">
<defs>
<clipPath id="scr"><rect x="${X0}" y="${TOP}" width="${X1-X0}" height="${BOT-TOP}" rx="10"/></clipPath>
<linearGradient id="glow" x1="0" x2="1"><stop offset="0" stop-color="#ffe878" stop-opacity="0"/><stop offset=".5" stop-color="#ffe878"/><stop offset="1" stop-color="#ffe878" stop-opacity="0"/></linearGradient>
<linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05080d" stop-opacity="0"/><stop offset="1" stop-color="#05080d" stop-opacity=".55"/></linearGradient>
</defs>
<style>
.c{fill:#ffe878;animation:down linear infinite}
@keyframes down{to{transform:translateY(var(--p))}}
.n{font:500 11px Archivo,'Helvetica Neue',Arial,sans-serif;fill:#141412;fill-opacity:.7;text-anchor:middle}
.l{font:700 12px Archivo,'Helvetica Neue',Arial,sans-serif;fill:#5d5a52;text-anchor:middle;animation:lock ${(S.length*1.25).toFixed(2)}s steps(1) infinite}
@keyframes lock{0%{fill:#e0301e}${(100/S.length).toFixed(2)}%{fill:#5d5a52}}
.nd{animation:scan ${(S.length*1.25).toFixed(2)}s cubic-bezier(.7,0,.3,1) infinite}
@keyframes scan{${S.map(([f],i)=>{const p=(i/S.length*100);return `${p.toFixed(2)}%{transform:translateX(${(fx(f)-fx(3.5)).toFixed(1)}px)}${(p+100/S.length*.75).toFixed(2)}%{transform:translateX(${(fx(f)-fx(3.5)).toFixed(1)}px)}`}).join('')}100%{transform:translateX(0)}}
.t{font:800 36px Archivo,'Helvetica Neue',Arial,sans-serif;fill:#ece8de;letter-spacing:-.5px}
.s{font:500 16px Archivo,'Helvetica Neue',Arial,sans-serif;fill:#c9d3df}
@media (prefers-reduced-motion:reduce){.c,.nd,.l{animation:none}}
</style>
<rect width="${W}" height="${H}" rx="14" fill="#ebe7de"/>
<rect x="${X0}" y="${TOP}" width="${X1-X0}" height="${BOT-TOP}" rx="10" fill="#05080d"/>
<g clip-path="url(#scr)">${noise}${car}<rect x="${X0}" y="${TOP}" width="${X1-X0}" height="${BOT-TOP}" fill="url(#fade)"/>
<rect x="${X0}" y="${TOP+118}" width="700" height="86" fill="#05080d" opacity=".78"/>
<text x="${X0+22}" y="${TOP+162}" class="t">Daniel Butnar · YO3DB</text>
<text x="${X0+22}" y="${TOP+190}" class="s">Every project is a station. Tune in at danielbutnar.github.io/shortwave</text></g>
${ticks}${labels}
<g class="nd"><rect x="${(fx(3.5)-1).toFixed(1)}" y="${TOP}" width="2" height="${H-TOP-14}" fill="#e0301e"/><path d="M${(fx(3.5)-7).toFixed(1)} ${H-14}h14l-7 -12z" fill="#e0301e"/></g>
</svg>`;
writeFileSync(out,svg);console.log(svg.length+' bytes');
