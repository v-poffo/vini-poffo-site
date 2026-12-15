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
 tela.classList.remove('activo')
 $('#voltar').textContent='← Polaroide'
 $('#painel').hidden=false
 barra.hidden=true
 $('#iniciar').disabled=!album.filmes[atual].url
 $('#iniciar').innerHTML=$('#iniciar').disabled?'Em breve':tri+(v.currentTime&&!v.ended?'Continuar':'Assistir')
}
function selecionar(i){
 atual=i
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
function mostrar(){
 clearTimeout(timer)
 if(!tela.classList.contains('activo'))return
 barra.hidden=false
 if(!v.paused)timer=setTimeout(()=>{if(!barra.matches(':focus-within'))barra.hidden=true},2600)
}
function erro(){
 if(!v.hasAttribute('src'))return
 capa()
 msg.textContent='Não foi possível reproduzir este vídeo. Confira o link e o formato do arquivo.'
}
function assistir(){
 const f=album.filmes[atual]
 if(!f.url)return
 msg.textContent=''
 if(!v.hasAttribute('src'))v.src=f.url
 tela.classList.add('activo')
 $('#voltar').textContent='← Coleção'
 $('#painel').hidden=true
 tela.scrollIntoView({block:'center'})
 mostrar()
 v.play().catch(e=>{if(e.name!=='AbortError')erro()})
}
$('#iniciar').onclick=assistir
function alternar(){if(v.paused)assistir();else v.pause()}
$('#play').onclick=alternar
v.onclick=()=>{if(barra.hidden)mostrar();else alternar()}
tela.onpointermove=mostrar
v.onerror=erro
v.onplay=v.onpause=()=>{
 $('#play').innerHTML=v.paused?tri:icon('M5 3H10V21H5Z M14 3H19V21H14Z')
 $('#play').setAttribute('aria-label',v.paused?'Reproduzir':'Pausar')
 mostrar()
}
function sair(){
 if(document.fullscreenElement)document.exitFullscreen()
 tela.classList.remove('cheia')
}
v.onended=()=>{sair();capa()}
const relogio=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
v.ontimeupdate=v.onloadedmetadata=()=>{
 const d=Number.isFinite(v.duration)?v.duration:0
 $('#tempo').value=d?1000*v.currentTime/d:0
 $('output').textContent=relogio(v.currentTime)+' / '+relogio(d)
}
$('#tempo').oninput=e=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*e.target.value/1000}
$('#som').onclick=()=>{v.muted=!v.muted}
v.onvolumechange=()=>{
 $('#som').innerHTML=icon('M2 9H6L12 4V20L6 15H2Z '+(v.muted?'M15 9L16 8L22 14L21 15Z M15 14L21 8L22 9L16 15Z':'M15 6Q24 12 15 18V16Q21 12 15 8Z'))
 $('#som').setAttribute('aria-label',v.muted?'Ativar som':'Silenciar')
}
v.onvolumechange()
$('#ampliar').innerHTML=icon('M3 3H10V5H5V10H3Z M14 3H21V10H19V5H14Z M3 14H5V19H10V21H3Z M19 14H21V21H14V19H19Z')
$('#ampliar').onclick=async()=>{
 if(document.fullscreenElement||tela.classList.contains('cheia'))return sair()
 try{await tela.requestFullscreen()}catch{tela.classList.add('cheia')}
}
document.onkeydown=e=>{
 if(!tela.classList.contains('activo'))return
 if(e.key==='Escape')sair()
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();alternar()}
 mostrar()
}
