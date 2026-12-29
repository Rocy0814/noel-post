const get = id => document.getElementById(id)
for (const [trigger, target] of [['collection','gifts'],['art','gallery'],['openLetter','letter']]) {
  const dialog = get(target)
  get(trigger).onclick = () => dialog.showModal()
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = event => {
    const rect = dialog.getBoundingClientRect()
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close()
  }
}
const flakes = get('flakes')
for(let n=0;n<65;n++){
  const flake = document.createElement('i')
  const size = 2 + Math.random()*5
  Object.assign(flake.style, {
    left: Math.random()*100+'%', width:size+'px', height:size+'px',
    opacity: Math.random()*.55+.3, animationDuration: 8+Math.random()*13+'s',
    animationDelay: -Math.random()*22+'s'
  })
  flakes.append(flake)
}
function setSnow(on){
  flakes.hidden = !on
  get('snow').setAttribute('aria-pressed',String(on))
}
setSnow(!matchMedia('(prefers-reduced-motion: reduce)').matches)
get('snow').onclick = () => setSnow(flakes.hidden)

let audio, timer, musicBus, fxBus, lastEffect=-Infinity
// Music box arrangement of Jingle Bells. Each digit is a scale degree.
const melody = '3330333035102000444443333223250033303330351020004444433355421000'
const notes = [0,523.25,587.33,659.25,698.46,783.99]
// Defer audio creation until the first gesture on the illustration.
let effectsEnabled=true
function newBus(){
  try {
    audio ??= new AudioContext()
    if(audio.state === 'suspended') audio.resume().catch(()=>{})
    const bus=audio.createGain()
    bus.gain.value=.125
    bus.connect(audio.destination)
    return bus
  } catch { return null }
}
function silence(bus){
  bus.gain.setTargetAtTime(0,audio.currentTime,.012)
  setTimeout(()=>bus.disconnect(),100)
  return null
}
get('sfx').onclick=()=>{
  effectsEnabled=!effectsEnabled
  if(!effectsEnabled && fxBus) fxBus=silence(fxBus)
  lastEffect=-Infinity
  get('sfx').setAttribute('aria-pressed',String(effectsEnabled))
}
function chime(hz,volume,delay=0,length=1.4,bus=fxBus){
  if(!bus) return
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  const now = audio.currentTime+delay
  tone.frequency.value = Math.min(660,hz*.5)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(volume,now+.085)
  gain.gain.exponentialRampToValueAtTime(.0001,now+length)
  tone.connect(gain).connect(bus)
  tone.start(now)
  tone.stop(now+length+.05)
}
get('music').onclick = () => {
  if(timer){
    clearInterval(timer)
    timer = null
    musicBus=silence(musicBus)
  } else {
    musicBus=newBus()
    if(!musicBus) return
    let beat = 0
    function play(){
      const note = notes[melody[beat]]
      if(note) chime(note,.085,0,1.45,musicBus)
      if(beat%4===0) chime(2*[131,196,131,196,175,131,147,196,131,196,131,196,175,131,196,131][beat/4],.05,0,1.7,musicBus)
      beat = (beat+1)%melody.length
    }
    play()
    timer = setInterval(play,315)
  }
  get('music').setAttribute('aria-pressed',String(!!timer))
}

const portrait = matchMedia('(max-aspect-ratio: 9/10)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const spots = get('spots'), effects = get('effects'), notice = get('notice')
const gifts = [
  ['🧸','小熊玩偶','送你一个长长的拥抱'],
  ['🍪','姜饼曲奇','这一口，留给今天的好心情'],
  ['🧣','羊毛围巾','替你挡住冬夜的风'],
  ['🎠','木马八音盒','愿你一直拥有小小的童心'],
  ['🍬','薄荷糖','祝你遇见意料之外的甜'],
  ['⭐','许愿星','闭上眼，把愿望悄悄告诉它']
]
let owned = new Set()
try {
  const saved = JSON.parse(localStorage.getItem('noel-stockings') || '[]')
  owned = new Set(saved.filter(i=>Number.isInteger(i)&&gifts[i]))
} catch {}
function renderShelf(){
  const hint = owned.size===6 ? '✦　礼物已集齐，点左上角回看　✦' : '✦　点点圣诞袜，收集六份礼物　✦'
  document.querySelectorAll('.divider,.mobileHint').forEach(el=>el.textContent=hint)
  get('count').textContent = owned.size ? '✦ '+owned.size+'/6' : ''
  get('shelf').innerHTML = gifts.map(([icon,name],i)=>
    owned.has(i) ? '<div><span>'+icon+'</span>'+name+'</div>' : '<div><span>?</span>未拆开</div>').join('')
  get('guide').textContent = owned.size===6 ? '六件礼物集齐啦！再点圣诞袜，重温一份祝福。' : '点画里的红色圣诞袜，找齐六件礼物。'
}
renderShelf()
let dismiss
function show(title,detail='',icon='',top=14){
  clearTimeout(dismiss)
  notice.style.top = top+'%'
  notice.innerHTML = (icon?'<strong>'+icon+'</strong>':'')+title+(detail?'<span>'+detail+'</span>':'')
  if(!reduced.matches) notice.animate?.([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:240})
  dismiss = setTimeout(()=>notice.replaceChildren(),detail?3600:1900)
}
function animate(node,frames,duration,delay=0){
  if(!node.animate) return node.remove()
  const motion=node.animate(frames,{duration,delay,fill:'both',easing:'ease-out'})
  motion.onfinish=()=>node.remove()
}
function dot(x,y,cls=''){
  const el=document.createElement('b')
  el.className=cls
  el.style.left=x+'%'
  el.style.top=y+'%'
  effects.append(el)
  return el
}
function burst(x,y,symbols,amount=14,mode='scatter'){
  if(reduced.matches) return
  for(let i=0;i<amount;i++){
    const el=dot(x,y)
    el.textContent=symbols[i%symbols.length]
    const size= Math.min(32,Math.max(15,spots.clientWidth*.021))
    el.style.fontSize=size*(.55+Math.random()*.7)+'px'
    const angle=i*6.28/amount, d=size*(1.6+Math.random()*3)
    const up=mode==='rise'
    const dx=up?(Math.random()-.5)*size*2:Math.cos(angle)*d
    const dy=up?-d:Math.sin(angle)*d
    animate(el,[{scale:.2,opacity:0},{scale:1,opacity:1,offset:.24},
      {transform:'translate('+dx+'px,'+dy+'px) rotate('+(up?0:i%2?45:-45)+'deg)',opacity:0,scale:.7}],up?1750:1050,Math.random()*(up?700:160))
  }
}
// Contours in the original pixel coordinates of each illustration.
const contours = {
  sock:[
    [306,49,'274,75 341,45 357,82 357,97 368,150 402,159 421,187 423,226 403,250 381,256 310,232 287,219 282,201 293,169 287,120 273,106'],
    [145,93,'112,101 183,83 196,116 190,126 215,181 244,198 256,219 249,238 226,254 197,252 146,231 131,213 137,178 125,142 116,136']
  ],
  bells:[
    [1400,70,'1327,80 1388,61 1454,78 1488,93 1531,131 1525,160 1494,184 1461,191 1436,186 1398,159 1381,195 1351,205 1318,201 1284,182 1261,154 1266,136'],
    [788,84,'743,105 783,84 829,101 887,150 890,174 864,201 817,219 795,213 788,196 779,215 751,220 711,207 684,182 689,155']
  ]
}
function swing(id){
  if(reduced.matches) return
  effects.querySelectorAll('.'+id).forEach(node=>node.remove())
  const mobile=portrait.matches
  const [w,h]=mobile?[941,1672]:[1672,941]
  const [x,y,points]=contours[id][+mobile]
  const poly=points.split(' ').map(pair=>{
    const [a,b]=pair.split(',')
    return a/w*100+'% '+b/h*100+'%'
  }).join(',')
  const paper=document.createElement('div'), piece=document.createElement('div')
  paper.className='paper '+id
  piece.className='cutout '+id
  paper.style.clipPath=piece.style.clipPath='polygon('+poly+')'
  piece.style.transformOrigin=x/w*100+'% '+y/h*100+'%'
  piece.append(document.querySelector('picture img').cloneNode())
  piece.firstChild.src=document.querySelector('picture img').currentSrc
  effects.append(paper,piece)
  animate(paper,[{opacity:1},{opacity:1}],940)
  animate(piece,[0,-9,8,-6,5,-3,2,0].map(a=>({rotate:a+'deg'})),940)
}
function canPlayEffect(){
  if(!effectsEnabled) return false
  fxBus ??= newBus()
  if(!fxBus || audio.currentTime-lastEffect<.45) return false
  lastEffect=audio.currentTime
  return true
}
function tune(seq,step=.17){
  if(!canPlayEffect()) return
  seq.slice(0,4).forEach((hz,i)=>chime(hz,.072,i*step,1.1))
}
function stocking(x,y){
  swing('sock')
  const options=gifts.map((_,i)=>i).filter(i=>!owned.has(i))
  const index=options.length?options[Math.floor(Math.random()*options.length)]:Math.floor(Math.random()*6)
  owned.add(index)
  try {localStorage.setItem('noel-stockings',JSON.stringify([...owned]))} catch {}
  renderShelf()
  const [icon,name,wish]=gifts[index]
  tune(owned.size===6?[523,659,784,1047,1319,1568,2093]:[523,659,784,1047])
  burst(x,y,['✦','⭐','✧',icon],18)
  if(!reduced.matches){
    const toy=dot(x,y)
    toy.textContent=icon
    toy.style.fontSize='clamp(32px,5cqw,72px)'
    animate(toy,[{scale:0},{scale:1.15,translate:'0 -100%',rotate:'-20deg',offset:.45},
      {translate:(50-x)*spots.clientWidth/100+'px 10px',scale:.5,opacity:0}],1000)
  }
  show(name+' · '+owned.size+'/6',wish+'<br>'+(owned.size===6?'已集齐！':'再点袜子抽礼物 · ')+'点左上角查看收藏',icon,portrait.matches?19:24)
}

// Each hit area is [center X, center Y, width, height] in percentages.
// Large regions come first so smaller ornaments on top get their own notes.
const areas=[
 ['type','圣诞祝词',[50,39,56,45],[50,30,100,26]],
 ['tree','点亮圣诞树',[10,52,30,78],[14,80,38,30]],
 ['deer','驯鹿',[90,43,25,56],[88,76,32,30]],
 ['presents','拆礼盒',[13,91,29,19],[18,95,38,10]],
 ['globe','小熊水晶球',[32,87,12,23],[38,93,17,14]],
 ['cocoa','热可可',[63,91,10,19],[53,94,13,11]],
 ['bag','糖果袋',[72,87,12,25],[65,93,15,14]],
 ['snowman','雪人',[83,81,15,39],[79,89,17,19]],
 ['collar','驯鹿的铃铛',[89.6,66,6,9],[87.5,83,7,5]],
 ['wreath','冬青花环',[50,11,14,23],[50,10,25,15]],
 ['sock','圣诞袜 · 抽一件礼物',[20.6,16,11,24],[19.5,9.3,18,14]],
 ['bells','摇响圣诞铃铛',[84,11,18,22],[84,7,26,14]],
 ['star','树顶许愿星',[8.8,12.5,8,15],[10,64,12,6]],
 ['drum','小鼓',[6.5,50,5,8],[10,79,8,4]],
 ['cookie','姜饼人',[11,74,6,12],[17,88,8,5]],
 ['tiny','树上的金铃',[5,75,5,7],[9,88,7,4]],
 ['bow','红丝带',[5,63,10,12],[9,85,12,5]],
 ['ribbon','蝴蝶结',[7,31,10,12],[9,71,12,5]],
 ['bauble','红色彩球',[2.6,52,5,9],[5,80,5,3]],
 ['blue','蓝色彩球',[11,46,5,9],[16,77,5,3]],
 ['gold','金色彩球',[13,65,5,9],[19,85,5,3]],
 ['mitten','小手套',[16,59,5,9],[24,83,6,4]],
 ['pine','金松果',[13,40,5,9],[20,75,6,4]],
 ['cane','拐杖糖',[71,79,10,9],[65,88,13,5]]
]
const lamps=[
 [[8.8,12],[5.5,25],[13,27],[2.7,39],[11,46],[2.6,52],[15.7,49],[13,65],[20.5,67],[6.2,79],[17.4,73],[21,82]],
 [[10,64],[7,69],[15,70],[5,80],[16,77],[19.5,84.5],[29,85.5],[25,87.5],[28,91]]
]
function lights(){
  const current=effects.querySelectorAll('.bulb')
  if(current.length) current.forEach(el=>el.remove())
  else lamps[+portrait.matches].forEach(([x,y],i)=>dot(x,y,'light bulb').style.animationDelay=-i*.17+'s')
}
function ring(low){
  if(!canPlayEffect()) return
  const hz=low?523:659
  chime(hz,.08,0,1.8)
  chime(hz*2,.009,0,.8)
  if(!low) chime(523,.055,.34,1.55)
}
const details={
  type:['圣诞快乐，愿你所愿皆成真',['✦','♡','✧'],[523,698,698,784,698,659]],
  bag:['接住这场糖果雨！',['🍬','🍭','✧'],[659,784,988,1175]],
  cane:['拐杖糖，是薄荷味的',['🍬','✧'],[880,1047,1319]],
  presents:['礼盒里藏着一场烟花',['✦','🎀','✧','✨'],[392,494,587,784]],
  wreath:['把平安挂在门前',['🍃','✧','❤️'],[659,784,988,784]],
  star:['嘘，许一个愿吧',['⭐','✦'],[784,988,1175,1568]],
  snowman:['雪球来啦！',['❄','❅','⛄'],[659,523,392]],
  cookie:['咔嚓！姜饼人分你一块曲奇',['🍪','✧'],[392,523]],
  drum:['咚，咚咚！',['♫','♪'],[110,82,110]],
  bow:['打个蝴蝶结，系住好运',['🎀','✦'],[659,880]],
  mitten:['小手暖暖，冬天不冷',['❤️','✦'],[587,784]],
  pine:['松果落进了雪地',['❄','✦'],[523,392]],
  leaves:['冬青捎来好运',['🍃','✦'],[587,740,880]],
  snowflake:['一片雪花，送给你',['❄','❅'],[1175,1568]],
  wish:['愿你岁岁平安，冬日常暖',['✦','✧'],[784,1047]]
}
function activate(id,x,y){
  notice.replaceChildren()
  notice.getAnimations?.().forEach(a=>a.cancel())
  const mobile=+portrait.matches
  const at=(a,b)=>mobile?b:a
  if(id==='sock') return stocking(x,y)
  if(['bells','collar','tiny'].includes(id)){
    if(id==='bells') swing(id)
    ring(id!=='bells')
    burst(x,y,['♫','✦','♪'])
    if(reduced.matches) show('叮叮当，铃儿响！')
    return
  }
  if(id==='tree'||['blue','gold','bauble'].includes(id)){
    if(id==='tree') lights()
    else {
      const light=dot(x,y,'light')
      setTimeout(()=>light.remove(),1800)
    }
    tune({tree:[523,659,784,1047],blue:[784],gold:[1047],bauble:[659]}[id])
    burst(x,y,['✦','♪'])
    return
  }
  if(id==='deer'){
    const nose=dot(...at([80.2,49.5],[73.6,76.4]),'light nose')
    setTimeout(()=>nose.remove(),4100)
    burst(...at([86,42],[82,74]),['❤️','♡'],9,'rise')
    tune([392,523,659])
    show('鲁道夫为你点亮了红鼻子')
    return
  }
  if(id==='cocoa'){
    burst(...at([62,85],[52,91]),['♨','♡','☁'],14,'rise')
    tune([330,392,494])
    show('热可可好了，小心烫！')
    return
  }
  if(id==='globe'){
    const [cx,cy]=at([32,85.7],[38.4,92])
    if(!reduced.matches) for(let i=0;i<38;i++){
      const dx=(Math.random()-.5)*at(9,12)
      const flake=dot(cx+dx,cy)
      flake.textContent='•'
      flake.style.cssText+=';color:white;text-shadow:0 0 2px #478ad0;font-size:clamp(10px,1.4cqw,22px)'
      const dy=spots.clientHeight*at(.064,.025)
      animate(flake,[{translate:'0 '+dy+'px',opacity:0},{translate:'0 -'+dy+'px',opacity:1,offset:.28},{translate:'0 '+dy+'px',opacity:0}],1500+Math.random()*900,Math.random()*550)
    }
    tune([1047,988,784,659,784],.18)
    show('小熊的世界下雪了')
    return
  }
  const [message,symbols,sequence]=details[id==='ribbon'?'bow':id]
  tune(sequence)
  burst(x,y,symbols,20)
  show(message,'','',y<24?at(35,26):12)
}
function layout(){
  effects.replaceChildren()
  spots.replaceChildren()
  const mobile=portrait.matches
  const snowPoints=mobile?[[33,10],[65,10],[6,19],[94,19],[5,50],[95,50],[4,60],[96,60]] :
    [[37,6],[28,23],[21,39],[23,52],[29,69],[59,18],[73,23],[80,38],[79,59],[70,69]]
  const snowAreas=snowPoints.map(([x,y],i)=>['snowflake'+i,'雪花 '+(i+1),[x,y,4,7],[x,y,8,5]])
  for(const [id,label,wide,tall] of [...areas,...snowAreas]){
    const [x,y,w,h]=mobile?tall:wide
    const btn=document.createElement('button')
    btn.className='hot'+(['sock','bells'].includes(id)?' hint':'')
    if(id==='sock'||id==='bells') btn.style.borderRadius='8%'
    btn.dataset.id=id
    btn.title=label
    btn.setAttribute('aria-label',label)
    Object.assign(btn.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
    btn.onclick=e=>{
      e.stopPropagation()
      btn.classList.remove('hint')
      const rect=spots.getBoundingClientRect()
      activate(id.startsWith('snowflake')?'snowflake':id,e.detail?(e.clientX-rect.left)*100/rect.width:x,e.detail?(e.clientY-rect.top)*100/rect.height:y)
    }
    spots.append(btn)
  }
}
layout()
portrait.addEventListener('change',layout)
spots.onclick=e=>{
  const x=e.offsetX/spots.clientWidth*100,y=e.offsetY/spots.clientHeight*100
  const mobile=portrait.matches
  let id='wish'
  if(y<6||y>95) id='leaves'
  else if(mobile? y<17&&x>10&&x<28 : y<27&&x>16&&x<25.5) id='sock'
  else if(mobile? y<14&&x>71 : y<21&&x>75&&x<92) id='bells'
  else if(mobile? x<27&&y>65 : x<19&&y>19) id='tree'
  else if(mobile? x>75&&y>64 : x>81&&y>22) id='deer'
  else if(x<34||x>66) id='snowflake'
  activate(id,x,y)
}

document.querySelectorAll('.divider,.mobileHint').forEach(button=>{
  button.onclick=()=>{
    if(owned.size===gifts.length) get('gifts').showModal()
    else spots.querySelector('[data-id="sock"]').click()
  }
})
