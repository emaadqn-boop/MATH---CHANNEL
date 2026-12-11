import {lessons} from './questions.js';
const clipByFilename = new Map(lessons.flatMap(g=>g.clips.map(c=>[c.file,c])));
const num = new Intl.NumberFormat('ar-QA');
const figureURL = file => new URL(file, import.meta.url).href;
export function g11Media(asset) {
 const file = asset.replace(/\.mp4$/, '-sound.mp4');
 return clipByFilename.get(file)?.board ? `./grade11-questions/boards/${file}` : `./${file}`;
}
const el=(tag,text,cls)=>{const e=document.createElement(tag); if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
function text(value){let out=el('span');if(!/[\u0600-\u06FF]/.test(value))return el('bdi',value,'math');
 const tokens=/(f\(x\) = aₙxⁿ|f\(x\)|g\(x\)|m\(x\)|p\(x\)|C\(x\)|d\(t\)|f\(k\)|[A-Za-zₙ]+\([^)]*\)|\([−+\d∞.]+,\s*[−+\d∞.]+\)|\[[−+\d∞.]+,\s*[−+\d∞.]+\]|[A-Za-z] (?:→|≥|≤|=|>|<|−|\+) [−+∞0-9/.]+|[A-Za-z]+)/g;
 let prev=0; for(const match of value.matchAll(tokens)){out.append(document.createTextNode(value.slice(prev,match.index)),el('bdi',match[0],'inline-math'));prev=match.index+match[0].length}out.append(document.createTextNode(value.slice(prev)));return out;
}
function draw(prompt,q,i) {
 prompt.replaceChildren();
 if(!q){prompt.dataset.question=''; prompt.hidden=true;return;}
 prompt.hidden=false;prompt.dataset.question=String(q.n??'tutorial');
 const choice=q.choices||q.tables;
 prompt.append(el('h2',q.n==null?'مثال مستقلّ للقسمة المطوّلة':`${choice?'اختيار من متعدد':'سؤال مقالي'} · ${num.format(q.n)} · صفحة ${num.format(q.p)}`));
 const p=el('p');p.append(text(q.text));prompt.append(p);
 if(q.math){const m=el('div',undefined,'equations');for(const v of q.math)m.append(text(v));prompt.append(m);}
 if(q.items){const m=el('ol');for(const v of q.items){const li=el('li');li.append(text(v));m.append(li)}prompt.append(m);}
 if(q.choices||q.tables){const out=el('div',undefined,q.tables?'tables':'choice-list');
 for(const [n,c] of (q.choices||q.tables).entries()){
 const cell=el('div',undefined,'option');cell.append(el('span',['أ','ب','ج','د'][n],'option-tag'));
 if(q.tables){const t=el('table');t.setAttribute('aria-label',`الخيار ${['أ','ب','ج','د'][n]}`);const body=el('tbody');for(const [j,values] of c.entries()){const row=el('tr');const h=el('th',j?'y':'x');h.scope='row';row.append(h,...values.map(v=>el('td',v)));body.append(row)}t.append(body);cell.append(t);}
 else if(Array.isArray(c)){const lines=el('div',undefined,'option-lines');lines.append(...c.map(text));cell.append(lines)}else cell.append(text(c));out.append(cell);
 }prompt.append(out);}
 if(q.graph){const f=el('figure');const img=el('img');img.src=figureURL(q.graph);img.alt=q.graphAlt||'التمثيل البياني المعطى في السؤال';const a=el('a','فتح الرسم بحجمه الكامل','open-graph');a.href=figureURL(q.graph);a.target='_blank';a.rel='noopener';f.append(img,a);prompt.append(f);}
}
export function g11Panel(React,video,asset){
 const ref=React.useRef(null);
 React.useLayoutEffect(()=>{
   const box=ref.current, media=video(), clip=clipByFilename.get(asset.replace(/\.mp4$/, '-sound.mp4'));
   let previous=-2, seek=false, handle=0, stopped=false;
   if(!box)return;
   if(!media||!clip){draw(box,null,-1);return;}
   function at(time){
     let i=media.ended?-1:0;
     if(i>=0)while(i+1<clip.cues.length&&clip.cues[i+1].frame<=time*12+.000003)i++;
     if(i!==previous){previous=i;draw(box,clip.cues[i],i);}
   }
   const ready=()=>{if(!seek)at(media.currentTime)};
   const startSeek=()=>{seek=true;media.classList.add('g11-seeking')};
   const finishSeek=()=>{seek=false;ready();media.classList.remove('g11-seeking')};
   const ending=()=>at(media.currentTime);
   const events={loadedmetadata:ready,seeking:startSeek,seeked:finishSeek,ended:ending,emptied:finishSeek};
   if('requestVideoFrameCallback' in media){
     const frame=(_,data)=>{if(stopped)return;if(!seek&&!media.seeking&&!media.paused)at(data.mediaTime);handle=media.requestVideoFrameCallback(frame)};
     handle=media.requestVideoFrameCallback(frame);
   } else events.timeupdate=ready;
   for(const [type,fn] of Object.entries(events))media.addEventListener(type,fn);
   ready();
   return()=>{stopped=true;if(handle)media.cancelVideoFrameCallback(handle);media.classList.remove('g11-seeking');for(const [type,fn] of Object.entries(events))media.removeEventListener(type,fn)};
 },[asset]);
 return React.createElement('div',{className:'g11-prompt',ref,'aria-live':'polite','aria-atomic':true,hidden:true});
}
export function g11Fullscreen(ev){
 const btn=ev.currentTarget, group=btn.closest('.tv-stage');
 if(document.fullscreenElement===group){document.exitFullscreen().catch(()=>{});return;}
 if(!group.requestFullscreen||!document.fullscreenEnabled){group.querySelector('.g11-fs-note').hidden=false;return;}
 group.requestFullscreen().catch(()=>{group.querySelector('.g11-fs-note').hidden=false});
}
