// ASBURY PARK · the games' own sounds and voice lines, made by hand (12 Dec 2026).
// Every game already makes its sounds in the page (chimes, bonks, splashes, giggles, the start beeps). When a recorded file is there it plays instead,
// and the made-up sound fills in until then (and for good, if no file is ever made). Files go in sounds/game/ (the sounds) and sounds/voice/ (the lines
// the games say that never change, like "Ready or not! Follow the giggles."). RUNWAY-PROMPTS.md, section 5, lists every file name and what goes in it.
// A line that changes as you play ("Found: Asbury Lanes. 3 of 8.") is always read by the device's own voice.
//   clip(audioContext, 'found', vol, pan, rate) plays sounds/game/found.mp3 and gives true, or gives false (the first time it only starts loading the file).
//   const voice = makeVoice();  voice.line(text) plays the recorded line for that text and gives true, or gives false (then read it out as before).
const BASE = new URL('./sounds/', import.meta.url).href, per = new WeakMap();
const bank = a => { let m = per.get(a); if (!m) per.set(a, m = {}); return m; };
function load(a, n) { const m = bank(a); if (n in m) return; m[n] = false; fetch(BASE + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(buf => { m[n] = buf; }).catch(() => { }); }   /* (each file is asked for once; a missing one is simply left to the made-up sound) */
function playBuf(a, b, vol, pan, rate) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(a.destination); } else g.connect(a.destination); s.start(); return s; }
export function clip(a, n, vol = 0.8, pan = 0, rate = 1) { if (!a) return false; const b = bank(a)['game/' + n]; if (!b) { load(a, 'game/' + n); return false; } if (a.state === 'running') playBuf(a, b, vol, pan, rate); return true; }
// the lines that never change: the words exactly as the games say them -> the file name in sounds/voice/
export const LINES = {
  'Go!': 'game-go', 'GO!': 'game-go', '3': 'game-three', '2': 'game-two', '1': 'game-one',
  'The free square. You are here.': 'game-free-square', 'Bingo stopped. Your card keeps until midnight.': 'game-bingo-stopped', 'There are not enough places near here for a bingo card.': 'game-bingo-too-few',
  'Hide and seek! Close your eyes and count to ten. Then follow the giggles.': 'game-hide-and-seek', 'Ready or not! Follow the giggles.': 'game-ready-or-not', 'Hide and seek stopped.': 'game-hide-stopped', 'The foxes could not come out to play just now.': 'game-foxes-not-out',
  '5K Fun Run! On your marks… Run north up the boardwalk to the TURN BACK flag, back to this arch, then north again to the finish.': 'game-5k-start', 'The 5K is on foot. Hop off first, then start at the arch.': 'game-5k-on-foot', 'The 5K is on foot, so that run does not count. Start again at the arch.': 'game-5k-not-counted', 'Turn back! Run south to the start arch.': 'game-5k-turn-back', 'Halfway and more! Now north to the FINISH arch.': 'game-5k-halfway', 'The 5K run is stopped.': 'game-5k-stopped',
  'Sandcastles! Press the build button again and again. The tide is coming in.': 'game-sand-start', 'Your castle is finished! Now watch the tide.': 'game-sand-finished', 'Sandcastles stopped.': 'game-sand-stopped',
  'You are in a bumper car. Push the way you want to go, and bump the fox drivers.': 'game-bumper-start',
  'Paint the mural wall. Pick a colour and draw. Press Done when you are finished.': 'game-mural-start', 'Walk a little closer to the wall.': 'game-mural-closer', 'The wall is blank again.': 'game-mural-blank', 'Your mural is on the wall. It stays on this device.': 'game-mural-done',
  'Sparkles! Nothing happens to you, but the foxes love them.': 'game-fight-sparkles', 'No fox is in the game just now.': 'game-fight-no-fox', 'Fresh and clean, back at your spot.': 'game-fight-fresh', 'You are outside the ring. Go back in, or the match stops.': 'game-fight-outside',
  'SUNSTONE! Full speed, and nothing can stop you.': 'game-kart-sunstone', 'HONEY TRAP dropped behind you.': 'game-kart-honey-dropped', 'Honey! You are stuck for a moment.': 'game-kart-honey-stuck', 'FOX BEAM fired. It missed.': 'game-kart-beam-missed', 'A fox is right behind you.': 'game-kart-fox-behind'
};
// the sounds, by file name in sounds/game/ (the same list is in RUNWAY-PROMPTS.md)
export const SOUNDS = ['found', 'win', 'giggle', 'bonk', 'tide-wash', 'sand-pat', 'sand-piece', 'beep', 'go-beep', 'km', 'fight-start', 'brush', 'throw', 'hit', 'sparkle', 'boost', 'honey', 'beam', 'item', 'lap', 'whoosh'];
export function makeVoice() {
  let a = null, cur = null, warmed = false;
  const ac = () => { if (!a) { const C = window.AudioContext || window.webkitAudioContext; if (C) try { a = new C(); } catch (e) { } } if (a && a.state === 'suspended') a.resume().catch(() => { }); return a; };
  return { line(text) { const n = LINES[String(text).trim()]; if (!n || !ac()) return false; if (!warmed) { warmed = true; for (const v of new Set(Object.values(LINES))) load(a, 'voice/' + v); }   /* (the first line any game says starts every line loading, so they are there by the next one) */
    const b = bank(a)['voice/' + n]; if (!b || a.state !== 'running') return false; try { if (cur) cur.stop(); } catch (e) { } if (window.speechSynthesis) speechSynthesis.cancel(); cur = playBuf(a, b, 1, 0, 1); return true; } };
}
