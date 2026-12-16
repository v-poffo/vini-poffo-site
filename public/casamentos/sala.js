'use strict'
const $ = q => document.querySelector(q)
const v = $('video'), tela = $('#tela'), barra = $('#barra')
const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const tri = icon('M5 3L21 12 5 21Z')
const msg = $('p')
let atual = 0, timer
document.title = album.nomes+' | Vini Poffo'
$('#nomes').textContent = album.nomes
$('#data').textContent = album.data || '· · ·'
function arte(el, url, marca){
 el.style.removeProperty('--imagem')
 if(url) el.style.setProperty('--imagem','url('+JSON.stringify(url)+')')
 el.dataset.marca = url ? '' : marca
}
const iniciais = album.nomes.split(' & ').map(n=>n[0]).join(' & ')
arte($('#retrato'),album.foto,iniciais)
function avaliar(){
 const key = 'vp:'+album.id+':'+atual
 let nota=0
 try{nota=Number(localStorage.getItem(key))}catch{}
 const grupo=$('#estrelas')
 grupo.replaceChildren()
 function pintar(){
  Array.from(grupo.children).forEach((b,i)=>{
   b.textContent=i<nota?'★':'☆'
   b.setAttribute('aria-pressed',String(i+1===nota))
  })
 }
 for(let i=1;i<=5;i++){
  const b=document.createElement('button')
  b.setAttribute('aria-label',i+' de 5 estrelas')
  b.onclick=()=>{
   nota=nota===i?0:i
   try{localStorage.setItem(key,nota)}catch{}
   pintar()
  }
  grupo.append(b)
 }
 pintar()
}
function capa(){
 v.pause()
 const ativo=tela.classList.contains('activo')
 clearTimeout(timer)
 if(document.fullscreenElement===tela)document.exitFullscreen().catch(()=>{})
 document.body.classList.remove('cinema')
 tela.classList.remove('activo','sumir','rodando','espera')
 $('#voltar').textContent='← Polaroide'
 $('#painel').hidden=false
 barra.hidden=true
 if(ativo) $("#iniciar").focus({preventScroll:true})
 $('#iniciar').disabled=!album.filmes[atual].url
 $('#iniciar').removeAttribute('aria-label')
 $('#iniciar').innerHTML=$('#iniciar').disabled?'Em breve':tri+(v.currentTime&&!v.ended?'Continuar':'Assistir')
}
function selecionar(i){
 atual=i
 prepararQualidade()
 const f=album.filmes[i]
 v.pause()
 v.removeAttribute('src')
 v.load()
 capa()
 msg.textContent=''
 arte(tela,f.capa,iniciais)
 $('h1').textContent=i?f.titulo:album.nomes
 $('#legenda').textContent=[i?album.nomes:f.titulo,album.data].filter(Boolean).join('  ·  ')
 v.setAttribute('aria-label',album.nomes+' — '+f.titulo)
 avaliar()
 $('#lista').replaceChildren()
 album.filmes.forEach((item,j)=>{
  if(i===j)return
  const b=document.createElement('button'), thumb=document.createElement('span')
  thumb.className='arte'
  arte(thumb,item.capa,'0'+(j+1))
  b.append(thumb,item.titulo)
  b.onclick=()=>{selecionar(j);$('#iniciar').focus()}
  $('#lista').append(b)
 })
 window.scrollTo(0,0)
}
$('#foto').onclick=()=>{
 $('#entrada').hidden=true
 $('main').hidden=false
 selecionar(0)
 $('#iniciar').focus({preventScroll:true})
}
$('#voltar').onclick=()=>{
 if(tela.classList.contains('activo')){capa();return}
 $('main').hidden=true
 $('#entrada').hidden=false
 $('#foto').focus()
}

const linha = d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/></svg>'
barra.insertAdjacentHTML('afterbegin','<button id="retorno" aria-label="Voltar à coleção" title="Voltar à coleção">'+linha('M20 12H4M11 5L4 12L11 19')+'</button>')
$('#som').insertAdjacentHTML('afterend','<input id="volume" type="range" aria-label="Volume" min="0" max="1" step="0.01" value="1">')
const tempo=$('#tempo'), volume=$('#volume'), ampliar=$('#ampliar')
barra.insertBefore(tempo,$('#play'))
tela.tabIndex=-1
$('#retorno').onclick=capa
function mostrar(){
 clearTimeout(timer)
 tela.classList.remove('sumir')
 if(!v.paused && tela.classList.contains('activo'))timer=setTimeout(()=>{
   if(!v.paused&&document.activeElement!==qualidade&&!barra.matches(':has(:focus-visible),:has(:active)'))tela.classList.add('sumir')
 },2800)
}
const qualidade=document.createElement('select')
qualidade.id='qualidade'
qualidade.setAttribute('aria-label','Qualidade do vídeo')
barra.insertBefore(qualidade,ampliar)
const baixar=document.createElement('a')
baixar.id='baixar'
baixar.download=''
baixar.innerHTML=linha('M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3')
barra.insertBefore(baixar,ampliar)
let modo='auto', nivel='4K', espera, origem
try{
 const escolha=localStorage.getItem('vp:qualidade:'+album.id)
 if(['4K','1080p','720p'].includes(escolha))modo=escolha
}catch{}
function nivelInicial(){
 if(qualidade.hidden)return '1080p'
 if(modo!=='auto')return modo
 return navigator.connection?.saveData?'720p':'4K'
}
function reduzir(){trocar(nivel==='4K'?'1080p':'720p',true)}
function prepararQualidade(){
 clearTimeout(espera)
 origem=album.filmes[atual].url
 qualidade.hidden=!['/andri-teri-1080p.mp4','/friends-1080p.mp4'].some(fim=>origem.endsWith(fim))
 const downloadURL=new URL(fonte('4K'),document.baseURI)
 downloadURL.searchParams.set('download','1')
 baixar.href=downloadURL.href
 baixar.title=qualidade.hidden?'Baixar em Full HD':'Baixar em 4K'
 baixar.setAttribute('aria-label',baixar.title)
 nivel=nivelInicial()
 atualizarMenu()
}
function atualizarMenu(){
 qualidade.innerHTML='<option value="auto">Auto'+(modo==='auto'?' · '+nivel:'')+'</option><option value="4K">4K</option><option value="1080p">1080p</option><option value="720p">720p</option>'
 qualidade.value=modo
}
function fonte(resolucao=nivel){
 if(origem.endsWith('/friends-1080p.mp4')){
  const arquivos={'4K':'friends-4k.mp4','1080p':'friends-v2-1080p.mp4','720p':'friends-720p.mp4'}
  return origem.replace('friends-1080p.mp4',arquivos[resolucao])
 }
 if(qualidade.hidden||resolucao==='1080p')return origem
 return origem.replace('andri-teri-1080p.mp4',resolucao==='4K'?'andri-teri-4k.mp4':'andri-tere.mp4')
}
function trocar(n,retomar=!v.paused){
 clearTimeout(espera)
 const ponto=v.currentTime
 nivel=n
 atualizarMenu()
 if(v.src===fonte()&&!v.error)return
 v.src=fonte()
 v.preload='auto'
 v.currentTime=ponto
 if(retomar)tocar()
 mostrar()
}
qualidade.onchange=()=>{
 modo=qualidade.value
 try{localStorage.setItem('vp:qualidade:'+album.id,modo)}catch{}
 trocar(nivelInicial())
 tela.focus({preventScroll:true})
}
function podeReduzir(){
 return !qualidade.hidden&&modo==='auto'&&nivel!=='720p'&&tela.classList.contains('activo')
}
function erro(){
 if(podeReduzir()){reduzir();return}

 if(!v.hasAttribute('src'))return
 capa()
 msg.textContent='Não foi possível reproduzir este vídeo. Tente novamente.'
}
function assistir(){
 const f=album.filmes[atual]
 if(!f.url)return
 msg.textContent=''
 const rect=tela.getBoundingClientRect()
 tela.style.setProperty('--top',Math.max(0,rect.top)+'px')
 tela.style.setProperty('--bottom',Math.max(0,innerHeight-rect.bottom)+'px')
 document.body.classList.add('cinema')
 tela.classList.add('activo')
 $('#painel').hidden=true
 barra.hidden=false
 tela.focus({preventScroll:true})
 if(!v.hasAttribute('src'))v.src=fonte()
 atualizar()
 mostrar()
 tocar()
}
function tocar(){v.play().catch(e=>{if(e.name!=='AbortError')erro()})}
$('#iniciar').onclick=assistir
function alternar(){if(v.paused)tocar();else v.pause()}
$('#play').onclick=alternar
v.onclick=()=>{if(tela.classList.contains('sumir'))mostrar();else alternar()}
tela.onpointermove=e=>{if(e.pointerType==='mouse')mostrar()}
qualidade.onblur=mostrar
barra.onfocusin=barra.onpointerdown=barra.onpointerup=mostrar
v.onerror=erro
v.onwaiting=()=>{
 tela.classList.add('espera')
 clearTimeout(espera)
 if(podeReduzir())espera=setTimeout(()=>{
  if(podeReduzir()&&!v.paused&&v.readyState<3)reduzir()
 },3500)
}
v.oncanplay=()=>tela.classList.remove('espera')
v.onplaying=()=>{clearTimeout(espera);tela.classList.add('rodando');tela.classList.remove('espera');mostrar()}
v.onplay=v.onpause=()=>{
 $('#play').innerHTML=v.paused?tri:icon('M5 3H10V21H5Z M14 3H19V21H14Z')
 $('#play').setAttribute('aria-label',v.paused?'Reproduzir':'Pausar')
 if(v.paused)tela.classList.remove('espera')
 mostrar()
}
v.onended=capa
const relogio=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function pintarBarra(input){input.style.setProperty('--p',100*input.value/input.max+'%')}
function atualizar(){
 const d=Number.isFinite(v.duration)?v.duration:0
 tempo.value=d?1000*v.currentTime/d:0
 pintarBarra(tempo)
 $('output').textContent=relogio(v.currentTime)+' / '+relogio(d)
 tempo.setAttribute('aria-valuetext',$('output').textContent)
}
v.ontimeupdate=v.onloadedmetadata=atualizar
tempo.oninput=()=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*tempo.value/1000;pintarBarra(tempo);mostrar()}
volume.oninput=()=>{v.volume=Number(volume.value);v.muted=v.volume===0;mostrar()}
$('#som').onclick=()=>{if(!v.volume){v.volume=.7;v.muted=false}else v.muted=!v.muted}
v.onvolumechange=()=>{
 const mudo=v.muted||v.volume===0
 volume.value=mudo?0:v.volume
 pintarBarra(volume)
 $('#som').innerHTML=linha('M3 9H7L12 5V19L7 15H3Z '+(mudo?'M16 10L21 15M16 15L21 10':'M16 9Q19 12 16 15M19 6Q25 12 19 18'))
 $('#som').setAttribute('aria-label',mudo?'Ativar som':'Silenciar')
}
v.onvolumechange()
if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))volume.hidden=true
function iconeTela(){
 const cheia=document.fullscreenElement===tela
 ampliar.innerHTML=linha(cheia?'M9 3V9H3 M15 3V9H21 M3 15H9V21 M15 21V15H21':'M3 9V3H9 M15 3H21V9 M3 15V21H9 M15 21H21V15')
 ampliar.setAttribute('aria-label',cheia?'Sair da tela cheia':'Tela cheia')
 mostrar()
}
document.onfullscreenchange=iconeTela
iconeTela()
ampliar.hidden=!document.fullscreenEnabled&&!v.webkitEnterFullscreen
ampliar.onclick=async()=>{
 if(document.fullscreenElement===tela)return document.exitFullscreen()
 try{await tela.requestFullscreen()}catch{v.webkitEnterFullscreen?.()}
}
document.onkeydown=e=>{
 if(!tela.classList.contains('activo'))return
 mostrar()
 if(e.key==='Escape'&&!document.fullscreenElement)capa()
 if(e.code==='Space'&&!['BUTTON','SELECT','A'].includes(e.target.tagName)){e.preventDefault();alternar()}
 if(!['INPUT','SELECT'].includes(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)&&Number.isFinite(v.duration)){
  e.preventDefault()
  v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+(e.key==='ArrowRight'?10:-10)))
 }
}
