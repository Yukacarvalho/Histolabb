/* Seção "Identificar" (alunos) e "Editor" (acesso: endereço do site + #editor) */
const HASH_EDITOR='fcb676364366bfd4afc1cee68dade32ac56357bf374ae8bc5549d9dd7b3a5a62';
const PUB=window.MARCAS||{};
let ED=false;try{ED=sessionStorage.getItem('hl_ed')==='1'}catch(e){}
let MK=PUB;
const rascunho=()=>{try{return JSON.parse(localStorage.getItem('hl_mk'))}catch(e){return null}};
if(ED)MK=rascunho()||structuredClone(PUB);
const I={n:null,modo:'ver',sel:-1,tool:'ponto',zoom:false,esc:null,nome:'',ed:D[0].n};
const lam=n=>D.find(s=>s.n==n),marks=n=>MK[n]||[];
const botao=(a,v,t,on)=>`<button class="chip ${on?'on':''}" data-${a}="${v}">${t}</button>`;
const palco=s=>`<div class="mkw"><div class="mkp" style="width:${I.zoom?220:100}%"><img src="${s.img}" alt="Lâmina ${s.n}"><svg></svg></div></div><button class="cta ghost sm" id="mz">${I.zoom?'Reduzir':'Ampliar'}</button>`;

/* desenha as marcações em pixels da imagem, para não distorcer setas e círculos */
function desenha(lista,{so=-1,sel=-1,nomes=false}={}){
 const img=$('.mkp img'),svg=$('.mkp svg');if(!img)return;
 if(!img.naturalWidth){img.onload=()=>desenha(lista,{so,sel,nomes});return}
 const W=img.naturalWidth,H=img.naturalHeight,u=W/(I.zoom?800:360);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=lista.map((m,i)=>{if(so>=0&&i!==so)return'';
  const x=m.x*W,y=m.y*H,c=i===sel?'#ffd400':'#111';let f='',lx=x,ly=y;
  if(m.t==='regiao')f=`<circle cx="${x}" cy="${y}" r="${m.r*W}" fill="rgba(255,212,0,.12)" stroke="#fff" stroke-width="${5*u}"/><circle cx="${x}" cy="${y}" r="${m.r*W}" fill="none" stroke="${c}" stroke-width="${2.5*u}"/>`;
  if(m.t==='seta'){const x2=m.x2*W,y2=m.y2*H,a=Math.atan2(y2-y,x2-x),p=d=>`${x2-15*u*Math.cos(a+d)},${y2-15*u*Math.sin(a+d)}`,path=`M${x} ${y}L${x2} ${y2}M${p(.5)}L${x2} ${y2}L${p(-.5)}`;
   f=`<path d="${path}" fill="none" stroke="#fff" stroke-width="${7*u}" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${c}" stroke-width="${3.5*u}" stroke-linecap="round"/>`}
  const rot=nomes||i===sel&&I.modo==='ver';
  return `<g data-i="${i}" style="cursor:pointer">${f}<circle cx="${lx}" cy="${ly}" r="${12*u}" fill="${c}" stroke="#fff" stroke-width="${2*u}"/><text x="${lx}" y="${ly}" text-anchor="middle" dy=".35em" font-family="'Times New Roman',Times,serif" font-size="${14*u}" font-weight="400" fill="${i===sel?'#111':'#fff'}">${i+1}</text>${rot?`<text x="${lx}" y="${ly-18*u}" text-anchor="${m.x<.25?'start':m.x>.75?'end':'middle'}" class="rot" font-family="'Times New Roman',Times,serif" font-weight="400" font-size="${15*u}" fill="#fff">${esc(m.nome)}</text>`:''}</g>`}).join('');
 /* etiqueta escura atrás de cada nome */
 svg.querySelectorAll('.rot').forEach(t=>{const b=t.getBBox(),r=document.createElementNS('http://www.w3.org/2000/svg','rect');
  Object.entries({x:b.x-6*u,y:b.y-3*u,width:b.width+12*u,height:b.height+6*u,rx:6*u,fill:'rgba(20,16,32,.85)'}).forEach(([k,v])=>r.setAttribute(k,v));t.before(r)});
}
const ligaZoom=f=>$('#mz').onclick=()=>{I.zoom=!I.zoom;f()};

function identificar(){
 const com=D.filter(s=>marks(s.n).length);
 if(!I.n||!marks(I.n).length){
  $('#v').innerHTML=`<h2 class="ph">Identificar componentes</h2><p class="sub">Toque nos marcadores e setas para reconhecer cada estrutura.</p><div class="grid">${com.map(s=>`<button class="tile" data-l="${s.n}" style="--c:${GC[s.g]}"><img loading="lazy" src="${s.th||s.img}" alt="Lâmina ${s.n}"><span class="cap">Lâmina ${s.n} · ${marks(s.n).length} marcações</span></button>`).join('')||'<p class="empty">Ainda não há lâminas marcadas.</p>'}</div>`;
  $$('[data-l]').forEach(b=>b.onclick=()=>{Object.assign(I,{n:+b.dataset.l,modo:'ver',sel:-1,zoom:false});identificar()});return}
 const s=lam(I.n),L=marks(I.n),tr=I.modo==='treino';
 if(tr&&!I.q)novaQ(L);
 const q=I.q;
 $('#v').innerHTML=`<button class="cta ghost sm" id="bk">← Outras lâminas</button><h2 class="ph">Lâmina ${s.n}</h2><div class="chips">${botao('m','ver','Explorar',!tr)}${botao('m','treino','Treinar',tr)}</div>${palco(s)}`+(tr?`<h3 class="qt">O que o marcador ${q.i+1} indica?</h3>${q.o.map((o,j)=>`<button class="opt ${q.r===null?'':o===L[q.i].nome?'ok':j===q.r?'no':''}" data-j="${j}" ${q.r===null?'':'disabled'}>${esc(o)}</button>`).join('')}${q.r===null?'':'<button class="cta" id="pq">Próxima</button>'}`:`<div class="legend">${I.sel<0?'Toque em um marcador, seta ou região.':`<b>${I.sel+1}. ${esc(L[I.sel].nome)}</b>${(c=>c?`<p>${esc(c.asp)}</p><p>${esc(c.fun)}</p>`:'')(C.find(c=>c.n===L[I.sel].nome))}`}</div>`);
 desenha(L,tr?{so:q.i,sel:q.i}:{sel:I.sel});
 $('#bk').onclick=()=>{I.n=null;I.q=null;identificar()};ligaZoom(identificar);
 $$('[data-m]').forEach(b=>b.onclick=()=>{I.modo=b.dataset.m;I.sel=-1;I.q=null;identificar()});
 if(tr){$$('.opt').forEach(b=>b.onclick=()=>{q.r=+b.dataset.j;identificar()});const p=$('#pq');if(p)p.onclick=()=>{I.q=null;identificar()}}
 else $('.mkp svg').onclick=e=>{const g=e.target.closest('g');if(g){I.sel=+g.dataset.i;identificar()}};
}
function novaQ(L){
 const ant=I.ult,ids=L.map((_,i)=>i).filter(i=>L.length<2||i!==ant),i=ids[Math.floor(Math.random()*ids.length)];I.ult=i;
 const certo=L[i].nome,outros=[...new Set([...mix(L.map(m=>m.nome)),...mix(C.map(c=>c.n))])].filter(n=>n!==certo).slice(0,3);
 I.q={i,o:mix([certo,...outros]),r:null};
}

async function sha(t){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('')}
function salvar(){try{localStorage.setItem('hl_mk',JSON.stringify(MK))}catch(e){alert('Não foi possível salvar o rascunho. Publique o arquivo antes de fechar.')}}
function editor(){
 if(!ED){$('#v').innerHTML=`<h2 class="ph">Editor</h2><p class="sub">Área restrita.</p><input type="password" id="pw" aria-label="Senha do editor" placeholder="Senha"><button class="cta" id="pk">Entrar</button><p id="pe" role="alert"></p>`;
  $('#pk').onclick=async()=>{if(await sha($('#pw').value)!==HASH_EDITOR){$('#pe').textContent='Senha incorreta.';return}ED=true;try{sessionStorage.setItem('hl_ed','1')}catch(e){}MK=rascunho()||structuredClone(PUB);mostraEd();editor()};return}
 I.q=null;I.sel=-1;I.n=null;
 const s=lam(I.ed),L=marks(I.ed);
 $('#v').innerHTML=`<h2 class="ph">Editor de marcações</h2><select id="el" aria-label="Lâmina">${D.map(d=>`<option value="${d.n}" ${d.n===s.n?'selected':''}>${d.n} · ${esc(d.a[0])}${marks(d.n).length?' ✔':''}</option>`).join('')}</select><input id="en" list="ec" placeholder="1) Nome do componente" value="${esc(I.nome)}" aria-label="Nome do componente"><datalist id="ec">${C.map(c=>`<option value="${esc(c.n)}">`).join('')}</datalist><p class="sub">2) Ponto: toque. Região ou seta: arraste (a ponta da seta fica onde soltar). Use “Rolar” para mover a imagem ampliada.</p><div class="chips">${[['ponto','Ponto'],['regiao','Região'],['seta','Seta'],['rolar','Rolar']].map(([v,t])=>botao('t',v,t,I.tool===v)).join('')}</div>${palco(s)}<div>${L.map((m,i)=>`<p>${i+1}. ${esc(m.nome)} <button class="chip" data-x="${i}">Excluir</button></p>`).join('')}</div><button class="cta" id="pb">Baixar marcacoes.js (publicar)</button><button class="cta ghost" id="dr">Descartar rascunho</button><button class="cta ghost" id="so">Sair do editor</button>`;
 const liga=()=>desenha(L,{nomes:true});liga();ligaZoom(editor);
 $('#el').onchange=e=>{I.ed=+e.target.value;editor()};$('#en').oninput=e=>I.nome=e.target.value;
 $$('[data-t].chip').forEach(b=>b.onclick=()=>{I.tool=b.dataset.t;editor()});
 $$('[data-x]').forEach(b=>b.onclick=()=>{MK[s.n].splice(+b.dataset.x,1);if(!MK[s.n].length)delete MK[s.n];salvar();editor()});
 const svg=$('.mkp svg');let a=null;
 const pos=e=>{const r=svg.getBoundingClientRect(),f=v=>+Math.min(1,Math.max(0,v)).toFixed(4);return{x:f((e.clientX-r.left)/r.width),y:f((e.clientY-r.top)/r.height),px:e.clientX,py:e.clientY,w:r.width}};
 if(I.tool!=='rolar'){svg.style.touchAction='none';svg.style.cursor='crosshair';
  svg.onpointerdown=e=>{if(!I.nome.trim()){alert('Escreva o nome do componente primeiro.');return}a=pos(e);svg.setPointerCapture(e.pointerId)};
  svg.onpointercancel=()=>a=null;
  svg.onpointerup=e=>{if(!a)return;const b=pos(e),d=Math.hypot(b.px-a.px,b.py-a.py),m={t:I.tool,nome:I.nome.trim(),x:a.x,y:a.y};a=null;
   if(m.t==='seta'){if(d<15)return;m.x2=b.x;m.y2=b.y}
   if(m.t==='regiao')m.r=+Math.max(.04,d/b.w).toFixed(4);
   (MK[s.n]=MK[s.n]||[]).push(m);salvar();editor()}}
 $('#pb').onclick=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['window.MARCAS='+JSON.stringify(MK)+';\n'],{type:'text/javascript'}));l.download='marcacoes.js';l.click()};
 $('#dr').onclick=()=>{if(!confirm('Apagar o rascunho e voltar ao que está publicado?'))return;try{localStorage.removeItem('hl_mk')}catch(e){}MK=structuredClone(PUB);editor()};
 $('#so').onclick=()=>{ED=false;MK=PUB;try{sessionStorage.removeItem('hl_ed')}catch(e){}history.replaceState(null,'',location.pathname);$('[data-t="editor"]').remove();go('home')};
}
function mostraEd(){if($('.nb[data-t="editor"]'))return;const b=document.createElement('button');b.className='nb on';b.dataset.t='editor';b.innerHTML='<span>✚</span>Editor';b.onclick=()=>go('editor');$('nav.bar').appendChild(b)}
if(ED)mostraEd();
let abriu=false;
render=function(){if(!abriu&&location.hash==='#editor')S.tab='editor';abriu=true;$$('.nb').forEach(b=>b.classList.toggle('on',b.dataset.t===S.tab));({home,atlas,cells,quiz,flash,identificar,editor})[S.tab]()};
addEventListener('hashchange',()=>{if(location.hash==='#editor'&&!$('.gate'))go('editor')});
addEventListener('keydown',e=>{if(e.key==='Escape'){const v=$('.vw');v?v.remove():closeSheet()}});
/* Dificulta que iniciantes vejam o código: Ctrl+U (com ou sem tecla Windows) fecha o site */
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='u'){e.preventDefault();window.close();document.body.innerHTML='';location.replace('about:blank')}},true);
/* mantém a rolagem (inclusive da imagem ampliada) ao redesenhar a mesma lâmina */
function semPular(f,chave){let ant;return()=>{const w=$('.mkw'),k=chave(),p=w&&k===ant?[scrollX,scrollY,w.scrollLeft,w.scrollTop]:null;f();ant=k;
 const img=$('.mkp img');if(!p||!img)return;const volta=()=>{const n=$('.mkw');if(!n)return;n.scrollLeft=p[2];n.scrollTop=p[3];scrollTo(p[0],p[1])};
 img.complete?volta():img.addEventListener('load',volta,{once:true})}}
editor=semPular(editor,()=>'e'+I.ed);identificar=semPular(identificar,()=>'i'+I.n);
