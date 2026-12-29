const get = id => document.getElementById(id)
for (const [trigger, target] of [['art','gallery'],['openLetter','letter']]) {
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

let audio, timer
// Music box arrangement of Jingle Bells. Each digit is a scale degree.
const melody = '3330333035102000444443333223250033303330351020004444433355421000'
const notes = [0,523.25,587.33,659.25,698.46,783.99]
function chime(hz,volume){
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  const now = audio.currentTime
  tone.frequency.value = hz
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(volume,now+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.65)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(now+1.7)
}
get('music').onclick = () => {
  if(timer){
    clearInterval(timer)
    timer = null
    audio.close()
  } else {
    audio = new AudioContext()
    let beat = 0
    function play(){
      const note = notes[melody[beat]]
      if(note){chime(note,.105); chime(note*2,.025)}
      if(beat%4===0) chime([131,196,131,196,175,131,147,196,131,196,131,196,175,131,196,131][beat/4],.07)
      beat = (beat+1)%melody.length
    }
    play()
    timer = setInterval(play,315)
  }
  get('music').setAttribute('aria-pressed',String(!!timer))
}
