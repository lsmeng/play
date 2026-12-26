// 六套雪服。捡雪花解锁,不花雪花,不收钱。jacket 外套, dark 外套暗部, pants 裤子, helmet 头盔, board 雪板条纹
export const kits=[
 {cn:'救援红',en:'Rescue Red',need:0,jacket:0xff351a,dark:0xb71e0e,pants:0x263e55,helmet:0xfeeee1,board:0xff351a,tip:0xfeeee1},
 {cn:'冰川蓝',en:'Glacier Blue',need:60,jacket:0x1b86f0,dark:0x0b4aa3,pants:0x2a2d3c,helmet:0xf4f8fb,board:0x23b7ff,tip:0xffd23c},
 {cn:'麦浪黄',en:'Wheat Yellow',need:160,jacket:0xffb300,dark:0xc97700,pants:0x20405a,helmet:0x22313f,board:0xffc21f,tip:0x22313f},
 {cn:'云杉绿',en:'Spruce Green',need:320,jacket:0x17a05c,dark:0x0a5f3a,pants:0x3b3330,helmet:0xffe9c9,board:0x2ed082,tip:0xff7a2e},
 {cn:'夜航紫',en:'Night Violet',need:560,jacket:0x7a43e6,dark:0x46209b,pants:0x1c2238,helmet:0x9af5d8,board:0x9af5d8,tip:0x7a43e6},
 {cn:'极光白',en:'Aurora White',need:900,jacket:0xf3f7fb,dark:0x18b8a4,pants:0x14545c,helmet:0x18e0b8,board:0x18e0b8,tip:0xff4fa0}
]
export const unlocked=n=>kits.filter(k=>n>=k.need).length
export const css=c=>'#'+c.toString(16).padStart(6,'0')
