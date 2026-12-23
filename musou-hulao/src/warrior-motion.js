import { THREE as B, sst } from './lib.js'
import { clamp, mix } from './game.js'
import { vec } from './warrior-sculpt.js'

const { sin, cos, abs, PI, sqrt, max } = Math
const down = vec(0, -1, 0),
  up = vec(0, 1, 0)
// Resolve a two-link chain in parent space. The bend vector picks the
// outside of the elbow, or the front of the knee.
const axis = vec(),
  bend = vec(),
  target = vec(),
  wrist = vec(),
  along = vec(),
  center = vec()
const basis = new B.Matrix4(),
  across = vec(),
  back = vec(),
  delta = vec()
function hinge(start, end, knee, a, b) {
  axis.subVectors(end, start)
  const d = max(0.001, axis.length())
  axis.divideScalar(d)
  bend.addScaledVector(axis, -bend.dot(axis)).normalize()
  const x = (a * a - b * b + d * d) / (2 * d)
  knee
    .copy(start)
    .addScaledVector(axis, x)
    .addScaledVector(bend, sqrt(max(0, a * a - x * x)))
}
function aim(part, end, len) {
  delta.subVectors(end, part.position)
  part.scale.y = delta.length() / len
  part.quaternion.setFromUnitVectors(down, delta.normalize())
}
function plant({ s, thigh, shin, boot }, style, height, walk, run, ride, weight, dodge) {
  const k = s * sin(walk),
    lift = max(0, s * cos(walk))
  const ankle = boot.position
  if (ride) ankle.set(s * 0.431, -0.535, -0.114)
  else {
    ankle.set(
      s * (style.stance + 0.094 + weight * 0.055 - dodge * 0.025),
      0.087 - height + 0.182 * run * lift ** 2,
      s * style.stride * (1 - run) - 0.354 * run * k - 0.18 * dodge * s,
    )
    const reach = 0.876,
      dx = ankle.x - thigh.position.x
    ankle.y = max(ankle.y, -sqrt(max(0.01, reach * reach - dx * dx - ankle.z * ankle.z)))
  }
  bend.set(s * (ride ? 0.49 : 0.24), 0, -1)
  hinge(thigh.position, ankle, shin.position, 0.447, 0.434)
  aim(thigh, shin.position, 0.447)
  aim(shin, ankle, 0.434)
  boot.rotation.set(ride ? -0.08 : run * lift * (-0.42 + 0.52 * k), -s * (ride ? 0.29 : 0.19), 0)
}
function grasp({ s, upper, fore, grip, cap }, distance, release, run, turn, attack) {
  grip.position.copy(center).addScaledVector(along, distance * s)
  if (s < 0 && release) grip.position.lerp(target.set(-0.225, 0.154 + 0.06 * run, -0.233), release)
  const shoulder = upper.position
  bend.set(0.86 * s, -1, 0.68 - 0.18 * attack)
  hinge(shoulder, grip.position, fore.position, 0.324, 0.376)
  aim(upper, fore.position, 0.324)
  back.subVectors(fore.position, grip.position)
  // Keep the wrist behind the handle instead of rotating the pole inside a fixed fist.
  axis.copy(along)
  if (s < 0 && release) axis.lerp(target.set(-0.52, 0.79, 0.28), release).normalize()
  back.addScaledVector(axis, -axis.dot(back))
  if (back.lengthSq() < 0.0002) back.set(0, 0, 1)
  across.crossVectors(axis, back).normalize()
  back.crossVectors(across, axis)
  grip.quaternion.setFromRotationMatrix(basis.makeBasis(across, axis, back))
  wrist.copy(grip.position).addScaledVector(back, 0.067)
  aim(fore, wrist, 0.323)
  cap.position.y = shoulder.y + max(0, fore.position.y - shoulder.y + 0.152) * 0.34
  cap.rotation.set((shoulder.z - fore.position.z) * 1.28, turn * 0.12, s * (0.05 + attack * 0.18))
}

// Each study describes an anticipation, contact and exit in chest space.
// Contact is timed to game.js (42% of the attack, or the end of wind-up).
const cuts = {
  pierce: [0.31, 0.06, 0.36, 0.19, 0.94, 0.16, 0.23],
  crush: [1.23, 0.19, -0.27, 0.87, 0.97, 1.06, 0.07],
  lift: [-0.36, 0.09, 1.12, 0.93, 0.99, 1.2, 0.1],
  charge: [0.39, -0.01, -0.23, 0.52, 0.97, 0.67, 0.19],
  reap: [0.31, 0.23, 0.04, 1.23, 1.06, 1.42, 0.06],
  hook: [-0.31, 0.21, 0.46, 1.14, 0.93, 1.38, 0.1],
}
export function pose(style, state, p, t, preview) {
  const { body, chest, head, arms, legs, pole } = state
  const walk = p.walk || 0,
    ride = +!!p.ride,
    run = clamp(abs(p.move || 0) / 7)
  const breath = sin(t * (style.move === 'crush' ? 3.6 : 2.43))
  const a = p.attack,
    special = p.skill > 0,
    hit = p.hit || 0,
    stun = clamp(p.stun || 0)
  const dodge = p.dodge ? sin(PI * clamp(p.dodge / 0.32)) : 0
  const heavy = !!a?.heavy
  const seq = a?.chain || 0
  const attack = a || p.wind > 0 || p.slam > 0
  const age = a
    ? clamp(a.age / a.duration)
    : p.wind > 0
      ? 0.42 * (1 - clamp(p.wind / (p.total || 1)))
      : p.slam > 0
        ? 1 - 0.58 * clamp(p.slam / 0.42)
        : 0
  const ult = special ? 1 - clamp(p.skill / 1.52) : 0
  const direction = a?.dir || (p.seq % 2 ? -1 : 1)
  const phase = sst(0.23, 0.61, age) * 2 - 1
  const load = attack ? sst(0, 0.208, age) * (1 - sst(0.61, 1, age)) : 0
  const turn = phase * direction * load
  const power = special ? sst(0, 0.11, ult) * (1 - sst(0.87, 1, ult)) : 0
  const weight = max(load, power)
  const facing = style.yaw + 0.18 * run * sin(walk)
  const kind = p.pose || (a?.pierce||heavy && seq === 1 ? 'charge' : a?.pull?'hook':seq === 2 ? 'lift' : style.move)
  const [start, contact, end, wind, sweep, reach, thrust] = cuts[kind]
  const reverse = direction < 0
  const follow = sin(phase * PI * 0.5)
  const snap = load * (1 - abs(phase))
  const lift = phase < 0 ? mix(contact, start, -follow) : mix(contact, end, follow)
  const cycle = ult * PI * 2
  const twirls = kind === 'crush' ? 1 : kind === 'charge' ? 3 : kind === 'reap' ? 2 : 4
  const spin = style.name==='fei'?sin(cycle)*.64:style.name==='ma'?sin(cycle*2)*.34:cycle*twirls
  const crouch = style.move === 'crush' ? 0.043 : style.move === 'hook' ? 0.034 : 0
  const height =
    (ride ? 0.878 : 0.913 - crouch) +
    0.007 * breath -
    0.071 * run * abs(sin(walk)) -
    0.119 * dodge -
    (heavy ? 0.138 : 0.083) * snap -
    0.063 * weight -
    0.084 * stun
  body.position.y = height
  for (const leg of legs) plant(leg, style, height, walk, run, ride, weight, dodge)
  const twist = mix(facing, (reverse ? 0.57 : 0.84) + direction * follow * wind, load)
  const lean =
    -0.049 -
    crouch -
    0.21 * run -
    0.32 * dodge +
    0.91 * hit -
    0.28 * stun -
    (heavy ? 0.235 : 0.14) * snap -
    0.075 * weight
  // Pivot the legs with the rotation. In the saddle alternate left and right.
  const hip = ride ? 0 : 0.38 * (twist - facing)
  body.rotation.y = hip + (ride ? 0 : spin)
  chest.rotation.set(
    lean,
    twist - hip + (ride ? 0.8 * sin(spin) : 0),
    -0.057 * turn - 0.31 * hit - 0.055 * weight,
    'YXZ',
  )
  head.rotation.set(
    -lean * 0.69 - 0.047 + 0.031 * breath - 0.28 * stun,
    -0.81 * clamp(twist, -0.86, 0.86) +
      0.057 * sin(t * 1.23) +
      (style.name === 'guan' ? 0.036 : 0.146) * +preview,
    0.027 * sin(t * 1.76) - 0.092 * turn,
    'YXZ',
  )
  if (preview && style.name === 'ma') {
    head.rotation.x -= 0.096
    head.rotation.y -= 0.109
    head.rotation.z -= 0.048
  } else if (preview && style.name === 'zhao') {
    head.rotation.x -= 0.052
    head.rotation.y += 0.21
  } else if (preview && style.name === 'ce') {
    head.rotation.y -= 0.26
    head.rotation.z += 0.09
    head.rotation.x += 0.05
  } else if (preview && style.name === 'lu') {
    head.rotation.x -= 0.115
    head.rotation.y += 0.3
  }
  const upright = style.name === 'guan' || style.name === 'mao' || (preview && style.name === 'ce')
  const relax = (1 - weight) * (upright && !preview ? 1 : 0)
  let pitch = mix(style.pitch + 0.017 * breath - run * 0.21 + 0.08 * ride, lift, load)
  let az = mix(style.sweep - 0.25 * run + 0.16 * ride, sweep - direction * follow * reach * 0.43, load)
  if (special) {
    az = mix(az, 1.24 + 0.39 * sin(cycle * twirls), power)
    pitch = mix(pitch, 0.176 + 0.31 * cos(cycle * twirls) + 0.24 * start, power)
    if(style.name==='fei'){pitch=.51+.97*cos(cycle*3);az=.6+.21*sin(cycle*3)}
    if(style.name==='ma'){pitch=.01+.18*sin(cycle*4);az=.45+.18*cos(cycle*4)}
    if(style.name==='guan')pitch=.1+.68*cos(cycle*2)
    if(style.name==='gan')az=1.19+.59*sin(cycle*4)
  }
  if (preview) {
    // Choke up on the shaft for the close-up, framing the blade beside the face.
    pitch = Math.min(pitch, upright ? 0.854 : 0.737)
    if (style.name === 'ma') pitch += 0.246
    if (style.name === 'gan') pitch += 0.098
    az = mix(az, 1.58, 0.27)
    if (style.name === 'guan') {
      pitch = 0.614
      az = 1.41
    }
    if (style.name === 'ce') {
      pitch = 0.87
      az = 1.1
    }
    if (style.name === 'zhao') {
      pitch = 0.41
      az = 1.57
    }
    if (style.name === 'lu') {
      pitch = 0.045
      az = 1.64
    }
    if (style.name === 'fei') {
      pitch = 0.195
      az = 1.31
    }
  }
  // The butt must pass outside the ribs during low guards and follow-through.
  const guard = 0.873 + 0.34 * (style.build - 1)
  const clearance = 1 - sst(guard, guard + 0.28, az)
  az = Math.max(guard, az)
  pitch += 0.31 * dodge
  along.set(sin(az) * cos(pitch), sin(pitch), -cos(az) * cos(pitch))
  center.set(
    0.017 + 0.312 * relax - 0.042 * turn + 0.019 * run - 0.079 * clearance,
    0.244 +
      0.024 * breath +
      0.042 * ride +
      0.082 * dodge +
      0.059 * weight +
      0.065 * power * sin(cycle * 2) +
      load * (0.144 * max(0, start) * max(0, -phase) - 0.055 * max(0, phase)),
    -0.381 - 0.054 * ride - 0.026 * run - thrust * snap - 0.019 * weight,
  )
  // Keep both targets inside their reach without changing the blade direction.
  const gap =
    (preview ? ({ zhao: 0.213, fei: 0.285, lu: 0.261, gan: 0.196, ma: 0.263 }[style.name] ?? 0.234) : 0.234) +
    0.027 * weight
  for (let i = 0; i < 2; i++)
    for (const { upper, s } of arms) {
      if (s < 0 && relax > 0.05) continue
      delta
        .copy(center)
        .addScaledVector(along, s * gap)
        .sub(upper.position)
      const d = delta.length()
      if (d > 0.692) center.addScaledVector(delta, 0.692 / d - 1)
    }
  pole.position.copy(center).addScaledVector(along, preview ? -0.394 : 0)
  pole.quaternion.setFromUnitVectors(up, along)
  pole.rotateY(0.14 + 0.31 * turn + 0.13 * breath)
  for (const arm of arms) grasp(arm, gap, relax, run, turn, weight)
  for (const { s, held, free } of arms)
    if (free) {
      free.visible = s < 0 && relax > 0.5
      held.visible = !free.visible
    }
  // Shout on heavy blows, the special and a boss windup; wince when struck.
  const shout = max(power, weight * (heavy ? 1 : 0.42), p.wind > 0 ? 0.75 : 0, p.slam > 0 ? 1 : 0)
  state.face(t, run, weight, turn, { hit: p.hit || 0, stun, fall: p.fall || 0, roar: shout, preview })
  state.crown(t, run, turn + 0.52 * power)
  state.skirt(walk, run, weight, ride)
  state.cape.update(t, run, turn + power * 0.79, ride)
}
