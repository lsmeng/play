import { THREE as B } from './lib.js'
import {
  joint,
  sides,
  patch,
  ell,
  rod,
  band,
  line,
  shell,
  stroke,
  gold,
  bronze,
  black,
  hairMat,
} from './warrior-sculpt.js'
const { sin, cos, PI } = Math
const ivory = 0xf4e4bd,
  cord = 0xac271b
export function bell(b, x, y, z, r) {
  ell(b, x, y, z, r, r * 1.12, r, gold, 0.89)
  band(b, y - r * 0.54, r * 1.08, r * 1.08, r * 0.21, bronze, 0.86, z, x)
  ell(b, x, y - r * 1.18, z, r * 0.38, r * 0.37, r * 0.38, black, 0.48)
  line(
    b,
    [
      [x - r * 0.43, y + r * 0.75, z],
      [x, y + r * 1.44, z],
      [x + r * 0.43, y + r * 0.75, z],
    ],
    r * 0.13,
    gold,
    0.9,
  )
  line(
    b,
    [
      [x - r * 0.46, y - r * 0.59, z - r * 0.69],
      [x, y - r * 0.21, z - r],
      [x + r * 0.46, y - r * 0.59, z - r * 0.69],
    ],
    r * 0.085,
    black,
    0.3,
  )
}

function lion(b, silver) {
  // Gold mask on the brow of the helm. Muzzle and lower fangs end above the eyes.
  ell(b, 0, 0.14, -0.09, 0.099, 0.081, 0.076, bronze, 0.85)
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const y = 0.202 - i * 0.017
      stroke(
        b,
        [
          [s * 0.054, y - 0.017, -0.115],
          [s * 0.1, y + 0.021, -0.093],
          [s * 0.149, y + 0.017, -0.05],
          [s * (0.152 + i * 0.003), y - 0.043, 0.039],
        ],
        [0.01, 0.024, 0.018, 0],
        i % 3 ? silver : gold,
        0.81,
        0.67,
      )
    }
    ell(b, s * 0.079, 0.195, -0.073, 0.03, 0.045, 0.019, gold, 0.82, 0.19, 0, -s * 0.42)
    ell(b, s * 0.041, 0.136, -0.156, 0.031, 0.021, 0.012, black, 0.54, 0, 0, s * 0.24)
    ell(b, s * 0.039, 0.134, -0.167, 0.011, 0.009, 0.006, 0xffbe3f, 0.76)
    stroke(
      b,
      [
        [s * 0.009, 0.122, -0.174],
        [s * 0.042, 0.16, -0.165],
        [s * 0.08, 0.158, -0.133],
        [s * 0.112, 0.191, -0.09],
      ],
      [0.01, 0.019, 0.013, 0],
      gold,
      0.91,
    )
    ell(b, s * 0.027, 0.103, -0.16, 0.032, 0.022, 0.024, gold, 0.84)
    stroke(
      b,
      [
        [s * 0.04, 0.098, -0.172],
        [s * 0.043, 0.077, -0.172],
        [s * 0.036, 0.059, -0.175],
      ],
      [0.009, 0.006, 0],
      ivory,
      0.49,
    )
  }
  ell(b, 0, 0.119, -0.181, 0.023, 0.014, 0.01, black, 0.61)
  stroke(
    b,
    [
      [0, 0.125, -0.156],
      [0, 0.179, -0.146],
      [0, 0.235, -0.097],
      [0, 0.27, 0.026],
    ],
    [0.018, 0.025, 0.012, 0],
    gold,
    0.9,
  )
}

function helmet(b, { name, metal, trim, dye }) {
  const massive = name === 'ren',
    horn = name === 'liao',
    lu = name === 'lu'
  const c = lu ? 0x3f2028 : metal
  shell(
    b,
    [
      [0.049, 0.136, 0.146],
      [0.08, 0.133, 0.141],
      [0.141, 0.109, 0.124],
      [0.18, 0.071, 0.087],
      [0.2, 0.018, 0.025],
      [0.2, 0.001, 0.001],
    ],
    c,
    0.85,
  )
  band(b, 0.062, 0.139, 0.149, 0.018, trim)
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6
    line(
      b,
      [
        [0.136 * sin(a), 0.061, 0.145 * cos(a)],
        [0.111 * sin(a), 0.141, 0.124 * cos(a)],
        [0.069 * sin(a), 0.184, 0.085 * cos(a)],
        [0, 0.204, 0],
      ],
      0.0039,
      trim,
      0.87,
    )
  }
  for (const s of sides) {
    // Articulated nape guard, kept behind the temples.
    for (let j = 0; j < 4; j++) {
      const ring = (u, v) => {
        const a = u * 1.97,
          r = 0.138 + 0.006 * (1 - v) + j * 0.004
        return [s * sin(a) * r, 0.032 - j * 0.038 + 0.05 * v - 0.022 * cos(a), 0.015 + cos(a) * r]
      }
      patch(b, 20, 3, ring, c, 0.81, s < 0)
      line(
        b,
        Array.from({ length: 9 }, (_, i) => ring(i / 8, 0)),
        0.004,
        j === 3 ? trim : bronze,
        0.9,
      )
    }
    if (horn || lu) {
      stroke(
        b,
        [
          [s * 0.065, 0.079, -0.093],
          [s * 0.158, 0.122, -0.046],
          [s * 0.211, 0.209, 0.02],
          [s * (horn ? 0.172 : 0.27), horn ? 0.359 : 0.28, 0.106],
        ],
        [0.03, 0.038, 0.024, 0.0002],
        horn ? ivory : gold,
        0.79,
        0.54,
        10,
      )
    }
    if (massive) {
      for (let j = 0; j < 3; j++)
        stroke(
          b,
          [
            [s * 0.05, 0.087 + j * 0.024, -0.11],
            [s * 0.162, 0.086 + j * 0.027, -0.02],
            [s * (0.23 - j * 0.022), 0.073 + j * 0.056, 0.046],
          ],
          [0.032, 0.028, 0],
          j === 1 ? trim : metal,
          0.86,
          0.41,
        )
    }
    stroke(
      b,
      [
        [0, 0.051, -0.149],
        [s * 0.061, 0.079, -0.137],
        [s * 0.122, 0.086, -0.07],
        [s * 0.14, 0.068, 0.024],
      ],
      [0.01, 0.012, 0.013, 0.001],
      trim,
      0.92,
    )
  }
  if (name === 'ma') lion(b, c)
  else {
    const h = massive ? 0.277 : lu ? 0.325 : 0.239
    stroke(
      b,
      [
        [0, 0.052, -0.153],
        [0, 0.126, -0.14],
        [0, 0.188, -0.104],
        [0, h, 0.042],
      ],
      [0.004, 0.027, 0.024, 0],
      trim,
      0.86,
      0.53,
    )
    ell(b, 0, 0.108, -0.154, 0.013, 0.024, 0.012, dye, 0.55)
  }
}

function plumes(b, c) {
  for (const s of sides) {
    const p = (t) => [
      s * (0.066 + 0.282 * t + 0.058 * sin(t * 3)),
      0.133 + 0.557 * sin(t * PI * 0.98) - 0.19 * t,
      0.018 + 1.16 * t * t,
    ]
    stroke(b, [0, 0.2, 0.4, 0.6, 0.8, 1].map(p), [0.013, 0.01, 0.008, 0.006, 0.001], gold, 0.83)
    for (const d of sides) {
      patch(
        b,
        5,
        92,
        (v, t) => {
          const [x, y, z] = p(t)
          const width = v * d * (0.017 + 0.022 * sin(PI * t) + 0.017 * t) * (1 - t ** 18)
          return [x + width, y + 0.023 * v * sin(t * 5), z + v * 0.036]
        },
        (v, t) =>
          new B.Color(sin(88 * t + v) > 0.25 ? c : sin(88 * t + v) > 0.01 ? gold : 0x3b1922).multiplyScalar(
            1 - 0.43 * v,
          ),
        0.26,
        d > 0,
      )
    }
    for (let i = 1; i < 8; i++) {
      const [x, y, z] = p(i / 8)
      stroke(
        b,
        [
          [x, y, z],
          [x + s * 0.048, y + 0.006, z + 0.035],
          [x + s * 0.072, y - 0.013, z + 0.108],
        ],
        [0.005, 0.009, 0],
        c,
        0.33,
      )
    }
  }
}

export function crown(head, style) {
  const { name, hair, dye, trim, metal } = style
  const helm = ['ma', 'lu', 'ren', 'liao', 'yuan'].includes(name)
  const stream = joint(head)
  stream.name = 'headdress'
  if (helm) helmet(head, style)
  if (name === 'lu') plumes(stream, cord)
  if (name === 'guan' || name === 'gan') {
    const cap = name === 'guan'
    if (cap)
      shell(
        head,
        [
          [0.062, 0.126, 0.14],
          [0.113, 0.132, 0.134, 0.006],
          [0.163, 0.104, 0.114, 0.028],
          [0.19, 0.092, 0.082, 0.056],
          [0.193, 0.004, 0.003, 0.066],
        ],
        dye,
        0.08,
        0.046,
      )
    for (let j = 0; j < (cap ? 5 : 3); j++) {
      const color = cap ? (j === 4 ? 0x238363 : dye) : j === 2 ? 0xe2ae52 : cord
      patch(
        head,
        64,
        5,
        (u, v) => {
          const a = u * 2 * PI,
            r = 0.116 + 0.004 * sin(v * PI) + 0.002 * cos(11 * a + j)
          return [
            sin(a) * r,
            0.055 + j * 0.013 + 0.021 * v + 0.016 * cos(a) + 0.011 * sin(a + j * 0.7),
            cos(a) * (r + 0.015),
          ]
        },
        color,
        0.1,
      )
    }
    if (cap) {
      ell(head, 0, 0.089, -0.138, 0.02, 0.026, 0.007, trim, 0.89)
      ell(head, 0, 0.09, -0.145, 0.012, 0.02, 0.006, 0x3bc8a6, 0.56)
    }
    for (const s of sides) {
      stroke(
        stream,
        [
          [0, 0.077, 0.138],
          [s * 0.069, 0.102, 0.207],
          [s * 0.106, -0.038, 0.33],
          [s * 0.16, -0.258, 0.48],
        ],
        [0.026, 0.037, 0.031, 0.021],
        cap ? dye : cord,
        0.1,
        0.23,
      )
      if (!cap) bell(head, s * 0.123, -0.084, -0.024, 0.018)
    }
  }
  if (name === 'zhao' || name === 'ce' || name === 'gan' || name === 'fei') {
    const rough = name === 'fei'
    ell(head, 0, 0.153, 0.038, 0.058, 0.066, 0.07, hair, hairMat)
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.007
      stroke(
        head,
        [
          [x, 0.13, -0.008],
          [x, 0.208 - 0.0004 * i * i, 0.012],
          [x, 0.201, 0.084],
          [x, 0.143, 0.106],
        ],
        [0.008, 0.008, 0.007, 0.003],
        i % 4 ? hair : 0x45302b,
        hairMat,
      )
    }
    band(head, 0.157, 0.068, 0.079, 0.022, trim, 0.83, 0.039)
    rod(head, [-0.103, 0.172, 0.036], [0.114, 0.177, 0.03], 0.006, 0.003, gold, 0.85)
    if (rough) {
      for (let j = 0; j < 54; j++) {
        const a = (PI * j) / 27,
          r = sin(j * 2.7)
        const lock = [
          [0.096 * sin(a), 0.056, 0.11 * cos(a)],
          [0.122 * sin(a), 0.126, 0.125 * cos(a)],
          [0.136 * sin(a + 0.16), 0.182 + 0.029 * r, 0.14 * cos(a) + 0.041],
          [0.156 * sin(a + 0.08 * r), 0.18 + 0.054 * r, 0.164 * cos(a) + 0.112],
        ]
        stroke(head, lock, [0.013, 0.021, 0.011, 0.0001], j % 4 ? hair : 0x3c2727, hairMat, 0.74)
        for (let k = 0; k < 2; k++)
          stroke(
            head,
            lock.map(([x, y, z], n) => [
              x + 0.018 * sin(a) + 0.007 * sin(j + k * 4 + n),
              y + 0.009 * n * sin(3 * j + k),
              z + 0.014 * cos(a) + 0.008 * cos(j + k * 5 + n),
            ]),
            [0.002, 0.004, 0.002, 0.0001],
            k ? 0x35232a : hair,
            hairMat,
            0.71,
            5,
            9,
          )
      }
      band(head, 0.074, 0.135, 0.147, 0.023, bronze, 0.8)
    } else if (name !== 'gan') {
      for (const s of sides) {
        stroke(
          head,
          [
            [0, 0.052, -0.134],
            [s * 0.054, 0.074, -0.113],
            [s * 0.112, 0.066, -0.02],
            [s * 0.068, 0.13, 0.078],
          ],
          [0.009, 0.012, 0.018, 0.005],
          trim,
          0.87,
        )
        for (let j = 0; j < (name === 'ce' ? 2 : 5); j++) {
          stroke(
            head,
            [
              [s * 0.052, 0.068, -0.099],
              [s * (0.099 + j * 0.01), 0.105 - j * 0.009, -0.056],
              [s * (0.112 + 0.012 * j), 0.144 - 0.007 * j, 0.024],
              [s * (0.092 + 0.021 * j), 0.208 - j * 0.019, 0.129],
            ],
            [0.005, 0.013, 0.01, 0.0001],
            j % 2 ? trim : metal,
            0.88,
            0.55,
          )
        }
      }
      ell(head, 0, 0.068, -0.131, 0.012, 0.02, 0.01, name === 'ce' ? cord : 0x4291bc, 0.63)
    }
  }
  if (name === 'xun' || name === 'mao') {
    const tall = name === 'xun'
    const y = tall ? 0.265 : 0.185
    shell(
      head,
      [
        [0.065, 0.119, 0.137],
        [0.123, 0.116, 0.124],
        [y, 0.074, 0.084, 0.04],
        [y + 0.003, 0.001, 0.001, 0.04],
      ],
      black,
      0.26,
    )
    for (let i = 0; i < 3; i++) band(head, 0.062 + i * 0.014, 0.122, 0.141, 0.012, i === 1 ? dye : gold)
    for (const s of sides) {
      stroke(
        head,
        [
          [0, 0.09, -0.146],
          [s * 0.04, 0.147, -0.107],
          [s * 0.044, y, -0.04],
        ],
        [0.005, 0.004, 0.003],
        gold,
        0.85,
      )
      stroke(
        head,
        [
          [s * 0.099, 0.1, 0.001],
          [s * 0.174, 0.129, 0.062],
          [s * (tall ? 0.301 : 0.21), 0.133, 0.233],
        ],
        [0.014, 0.021, 0.007],
        tall ? black : trim,
        0.41,
        0.4,
      )
    }
  }
  const plume = { zhao: 0xece8d9, ma: 0xebe0c9, ce: hair, gan: hair, yuan: cord, liao: 0x92151a }[name]
  if (plume) {
    const len = name === 'ma' ? 0.84 : name === 'ce' ? 0.55 : 0.44
    for (let i = 0; i < 22; i++) {
      const x = 0.043 * sin(i * 4),
        y = 0.036 * cos(i * 4)
      stroke(
        stream,
        [
          [x * 0.53, helm ? 0.197 : 0.177, 0.043],
          [x, 0.264 + y, 0.158],
          [x * 1.36, 0.222 + y, 0.21 + len * 0.22],
          [x + 0.05, 0.096 + y, 0.22 + len * 0.55],
          [x * 1.72 + 0.092, -0.156 + 0.067 * sin(i), len + 0.083],
        ],
        [0.009, 0.018, 0.014, 0.01, 0],
        i % 6 ? plume : plume === hair ? 0x52322a : trim,
        hairMat,
        0.57,
      )
    }
  }
  return (t, run, turn) => {
    stream.rotation.set(
      -0.04 * sin(t * 3) - 0.24 * run,
      0.063 * sin(4 * t) - turn * 0.32,
      0.052 * sin(t * 2.3),
    )
  }
}
