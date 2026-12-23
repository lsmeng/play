// A cat chooses an actual place, deterministically. The photographer can reshape its habitat.
import {cells,X,Z,K,near,dist} from './garden.mjs'
export const portraits=[
 ['廊下观鱼|Fishwatch','水上桥板|Bridge','临水花树|Bloom beside water'],
 ['山眠|Hill nap','最高层的石|Rock on the top terrace','最低层松下|Pine on the lowest terrace'],
 ['踏雪|Snow prints','冰上的灯|Lantern on ice','雪里花树|Blossom in snow'],
 ['潮声|Surf','岸边芭蕉|Waterside plantain','四面环水的亭|Hall surrounded by water'],
 ['听檐|Drizzle','雨中灯下|Lantern in rain','墙边的柳|Willow by a wall'],
 ['窗内|Through','墙外小径|Path next to a wall','漏窗边的灯|Lantern by a window'],
 ['竹影|Bamboo shade','两株竹之间的石|Rock with two bamboo neighbors','林中小径|Path beside bamboo'],
 ['藕香|Lotus scent','水中亭|Hall on water','莲旁的灯|Lantern beside a marked lotus'],
 ['深处|Hollow','假山洞内|Inside a cave','过洞的游廊里|Gallery inside a cave'],
 ['守夜|Night watch','夜里两灯间的小径|Night path between lanterns','有灯的亭|Hall next to a lantern'],
 ['无尘|Stillness','紧邻花树的石|Rock beside a bloom','砂上独松，四邻留空|Pine on sand with four blank neighbors'],
 ['归客|Return','旧亭|Grafted hall','新亭旁的花树|Blossom next to a new hall']
]
export function habitat(g,l,n){
 let a=g.a,nearby=(i,f)=>near(i).filter(j=>f(a[j],j)).length
 let wet=c=>c.w,wall=c=>c.t=='b',lamp=c=>c.t=='l',bamboo=c=>c.t=='t',bloom=c=>bamboo(c)&&c.v==1,cave=c=>c.t=='r'&&c.v>=2
 return cells.filter(i=>{
 let c=a[i],t=c.t,tree=bamboo(c),path=t=='p',hall=t=='h',bank=nearby(i,wet),rock=t=='r',pine=tree&&!c.v
 if(!n)return !t&&!c.w&&!l.road.has(i)&&X(i)>0&&X(i)<12&&Z(i)>0&&Z(i)<12
 switch(g.id){
 case 0:return n==1?l.bridges.includes(i):bloom(c)&&bank
 case 1:return n==1?rock&&Z(i)<=2:pine&&Z(i)>=9
 case 2:return n==1?c.w&&lamp(c):bloom(c)&&g.weather==2
 case 3:return n==1?tree&&c.v==3&&bank:hall&&bank==4
 case 4:return n==1?lamp(c)&&g.weather==1:tree&&c.v==2&&nearby(i,wall)
 case 5:return n==1?path&&nearby(i,wall):lamp(c)&&nearby(i,(_,j)=>l.windows.includes(j))
 case 6:return n==1?rock&&nearby(i,bamboo)>=2:path&&nearby(i,bamboo)
 case 7:return n==1?hall&&c.w:lamp(c)&&nearby(i,(_,j)=>[55,111,87].includes(j))
 case 8:return cave(c)&&(n==1||l.chains.some(p=>p.includes(i)))
 case 9:return n==1?g.time==2&&path&&nearby(i,lamp)>=2:hall&&nearby(i,lamp)
 case 10:return n==1?rock&&nearby(i,bloom):pine&&nearby(i,c=>!c.t&&!c.w)==4
 case 11:return n==1?hall&&c.old:bloom(c)&&nearby(i,c=>c.t=='h'&&!c.old)
 }
 })
}
export function locate(g,l){
 let n=(g.cats||[]).length
 if(n>=3)return -1
 let list=habitat(g,l,n)
 // Water-dominated islands or ice fields may have no empty center.
 if(n==0&&!list.length)list=cells.filter(i=>!g.a[i].w&&!g.a[i].t)
 if(n==0&&!list.length)list=l.halls
 return list[(g.id*17+g.seed+23+n*7)%list.length]??-1
}
