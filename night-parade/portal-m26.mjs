// The only file a platform build has to touch. No SDK is wired in: every hook is a no-op that keeps the game running alone.
// Game -> platform: start(), pause(), save(). Platform -> game: bind() hands over { pause, resume, mute }.
let game={pause(){},resume(){},mute(){}}
export const portal={
 // 1. start: a run begins or resumes (CrazyGames gameplayStart, YouTube gameReady/firstFrame).
 start(){},
 // 2. pause: play stops for a menu, a draft, a death or a hidden tab (gameplayStop).
 pause(){},
 // 3. mute: call with true/false when the platform's sound switch changes. The player's own volume is kept.
 mute(on){game.mute(!!on)},
 // 4. save: one string per key. load() must answer synchronously, so fetch cloud data before main-m26p117d.mjs starts.
 save(key,text){localStorage.setItem(key,text)},
 load(key){return localStorage.getItem(key)},
 bind(api){game=api},
 // Platform asks the game to stop or carry on (ads, focus loss).
 suspend(on){on?game.pause():game.resume()}
}
