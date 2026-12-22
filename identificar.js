/* Seção "Identificar" (alunos) e "Editor" (acesso: endereço do site + #editor) */
const HASH_EDITOR='fcb676364366bfd4afc1cee68dade32ac56357bf374ae8bc5549d9dd7b3a5a62';
let PUB=window.MARCAS||{};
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
 const W=img.naturalWidth,H=img.naturalHeight,u=W/(img.clientWidth||360);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const traco=(d,extra='')=>`<path d="${d}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="${2.6*u}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2b2238" stroke-width="${u}" stroke-linecap="round" ${extra}/>`;
 const texto=(x,y,t,anc)=>`<text x="${x}" y="${y}" text-anchor="${anc}" font-family="'Times New Roman',Times,serif" font-size="${13*u}" fill="#1c1526" stroke="rgba(255,255,255,.9)" stroke-width="${2.5*u}" paint-order="stroke">${t}</text>`;
 /* regiões por baixo, para não cobrirem os outros marcadores */
 svg.innerHTML=lista.map((m,i)=>[m,i]).sort((a,b)=>(b[0].t==='regiao')-(a[0].t==='regiao')).map(([m,i])=>{if(so>=0&&i!==so)return'';
  const x=m.x*W,y=m.y*H,on=i===sel;let f='';
  if(m.t==='regiao'){const R=m.r*W;f=`<circle cx="${x}" cy="${y}" r="${R}" fill="transparent"/>`+traco(`M${x-R} ${y}a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0`,`stroke-dasharray="${4*u} ${3*u}"`)}
  if(m.t==='seta'){const x2=m.x2*W,y2=m.y2*H,g=Math.atan2(y2-y,x2-x),q=d=>`${x2-7*u*Math.cos(g+d)} ${y2-7*u*Math.sin(g+d)}`;f=traco(`M${x} ${y}L${x2} ${y2}M${q(.45)}L${x2} ${y2}L${q(-.45)}`)}
  const anc=m.x<.25?'start':m.x>.75?'end':'middle';
  return `<g data-i="${i}" style="cursor:pointer">${f}<circle cx="${x}" cy="${y}" r="${16*u}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${(on?4.5:3)*u}" fill="${on?'#c93b76':'#fff'}" stroke="#2b2238" stroke-width="${u}"/>${nomes?texto(x+6*u,y-5*u,i+1,'start'):''}${on&&I.modo==='ver'&&!nomes?texto(x,y-10*u,esc(m.nome),anc):''}</g>`}).join('');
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
 $('#v').innerHTML=`<button class="cta ghost sm" id="bk">← Outras lâminas</button><h2 class="ph">Lâmina ${s.n}</h2><div class="chips">${botao('m','ver','Explorar',!tr)}${botao('m','treino','Treinar',tr)}</div>${palco(s)}`+(tr?`<h3 class="qt">O que a marcação indica?</h3>${q.o.map((o,j)=>`<button class="opt ${q.r===null?'':o===L[q.i].nome?'ok':j===q.r?'no':''}" data-j="${j}" ${q.r===null?'':'disabled'}>${esc(o)}</button>`).join('')}${q.r===null?'':'<button class="cta" id="pq">Próxima</button>'}`:`<div class="legend">${I.sel<0?'Toque em um marcador, seta ou região.':`<b>${esc(L[I.sel].nome)}</b>${(c=>c?`<p>${esc(c.asp)}</p><p>${esc(c.fun)}</p>`:'')(C.find(c=>c.n===L[I.sel].nome))}`}</div>`);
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
 $('#v').innerHTML=`<h2 class="ph">Editor de marcações</h2><select id="el" aria-label="Lâmina">${D.map(d=>`<option value="${d.n}" ${d.n===s.n?'selected':''}>${d.n} · ${esc(d.a[0])}${marks(d.n).length?' ✔':''}</option>`).join('')}</select><input id="en" list="ec" placeholder="1) Nome do componente" value="${esc(I.nome)}" aria-label="Nome do componente"><datalist id="ec">${C.map(c=>`<option value="${esc(c.n)}">`).join('')}</datalist><p class="sub">2) Ponto: toque. Região ou seta: arraste (a ponta da seta fica onde soltar). Use “Rolar” para mover a imagem ampliada.</p><div class="chips">${[['ponto','Ponto'],['regiao','Região'],['seta','Seta'],['rolar','Rolar']].map(([v,t])=>botao('t',v,t,I.tool===v)).join('')}</div>${palco(s)}<div>${L.map((m,i)=>`<p>${i+1}. ${esc(m.nome)} <button class="chip" data-x="${i}">Excluir</button></p>`).join('')}</div><input id="rp" placeholder="usuario/repositorio" aria-label="Repositório no GitHub"><input type="password" id="tk" placeholder="Token do GitHub" aria-label="Token do GitHub"><button class="cta" id="gh">Publicar para todos</button><p id="st" role="status"></p><button class="cta ghost" id="pb">Baixar marcacoes.js (cópia)</button><button class="cta ghost" id="dr">Descartar rascunho</button><button class="cta ghost" id="so">Sair do editor</button>`;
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
 ligaPublicar();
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
/* Dificulta que iniciantes vejam o código: F12, Ctrl+U ou Ctrl+Shift+I fecha o site */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='f12'||(e.ctrlKey||e.metaKey)&&(k==='u'||e.shiftKey&&k==='i')){e.preventDefault();window.close();document.body.innerHTML='';location.replace('about:blank')}},true);
/* mantém a rolagem (inclusive da imagem ampliada) ao redesenhar a mesma lâmina */
function semPular(f,chave){let ant;return()=>{const w=$('.mkw'),k=chave(),p=w&&k===ant?[scrollX,scrollY,w.scrollLeft,w.scrollTop]:null;f();ant=k;
 const img=$('.mkp img');if(!p||!img)return;const volta=()=>{const n=$('.mkw');if(!n)return;n.scrollLeft=p[2];n.scrollTop=p[3];scrollTo(p[0],p[1])};
 img.complete?volta():img.addEventListener('load',volta,{once:true})}}
editor=semPular(editor,()=>'e'+I.ed);identificar=semPular(identificar,()=>'i'+I.n);
/* envia marcacoes.js ao GitHub; o token fica somente neste navegador */
function ligaPublicar(){
 const ler=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
 $('#rp').value=ler('hl_rp');$('#tk').value=ler('hl_tk');
 $('#gh').onclick=async()=>{const repo=$('#rp').value.trim(),tk=$('#tk').value.trim(),diz=t=>{const e=$('#st');if(e)e.textContent=t};
  if(!repo||!tk){diz('Preencha o repositório e o token.');return}
  diz('Publicando…');$('#gh').disabled=true;
  try{const url=`https://api.github.com/repos/${repo}/contents/marcacoes.js`,h={Authorization:'Bearer '+tk,Accept:'application/vnd.github+json'};
   const a=await fetch(url,{headers:h,cache:'no-store'});if(!a.ok&&a.status!==404)throw a.status;
   const corpo={message:'Atualiza marcações'};
   const bytes=new TextEncoder().encode('window.MARCAS='+JSON.stringify(MK)+';\n');let bin='';bytes.forEach(c=>bin+=String.fromCharCode(c));corpo.content=btoa(bin);
   if(a.ok)corpo.sha=(await a.json()).sha;
   const r=await fetch(url,{method:'PUT',headers:h,body:JSON.stringify(corpo)});if(!r.ok)throw r.status;
   PUB=structuredClone(MK);try{localStorage.setItem('hl_rp',repo);localStorage.setItem('hl_tk',tk)}catch(e){}
   diz('Publicado. Aparece para todos em alguns minutos.')}
  catch(e){diz('Não foi possível publicar'+(typeof e==='number'?' (erro '+e+')':'')+'. Confira o repositório, o token e a internet.')}
  const b=$('#gh');if(b)b.disabled=false}}
