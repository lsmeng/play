import { pack, revive } from './sim.js'
export class Watch {
  constructor() {
    this.ring = []
    this.key = null
  }
  remember(s) {
    if (this.key !== s) {
      this.key = s
      this.ring = []
    }
    if (s.recalled || s.tick % 16 !== 0) return
    this.ring.push(pack(s))
    if (this.ring.length > 6) this.ring.shift()
  }
  seconds(s) {
    return this.key === s && !s.recalled && this.ring.length ? (s.tick - this.ring[0].tick) / 8 : 0
  }
  recover(s) {
    if (!this.seconds(s)) return null
    let old = revive(this.ring[0])
    old.status = 'pause'
    old.recalled = true
    this.ring = []
    return old
  }
}
