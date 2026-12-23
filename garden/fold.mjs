import {blank,K,X,Z,send} from './garden.mjs'
import panels from './quilt.mjs'
export const folds=[
 '一隅顺转|Quarter turn',
 '同列上下对调|Flip a column north to south',
 '冰镜，同行左右对调|Mirror a row',
 '连着同列一起转|Turn a column of plots',
 '整行向东移一园|Slide a row east',
 '对角两园反向转|Counter-rotate opposite plots',
 '同列上下轮换|Cycle a column south',
 '点中央转四角，点别处转本园|Center turns corners, others turn alone',
 '左右邻园逆转|Turn, counter-turn left and right neighbors',
 '上下邻园同转|Turn with north and south neighbors',
 '同行向东移，所选园转身|Spin chosen plot and slide its row east',
 '同列南移，所选园转身|Spin chosen plot and slide its column south'
]
const A=Array.from({length:9},(_,i)=>i),B=Array.from({length:16},(_,i)=>i)
export const square=i=>X(i)>=12||Z(i)>=12||i<0?-1:Math.floor(X(i)/4)+Math.floor(Z(i)/4)*3
export const at=(j,p)=>K((j%3)*4+p%4,Math.floor(j/3)*4+Math.floor(p/4))
export function affected(id,j){
 let x=j%3,y=j-x
 switch(id){
 case 0:return [j]
 case 1:case 3:case 6:case 11:return [x,x+3,x+6]
 case 2:case 4:case 10:return [y,y+1,y+2]
 case 5:return j==4?[4]:[j,8-j]
 case 7:return j==4?[0,2,6,8]:[j]
 case 8:return A.filter(i=>Math.abs(i-j)<=1&&i-i%3==y)
 case 9:return A.filter(i=>i%3==x&&Math.abs(i-j)<=3)
 }
}
export function fold(g,j,reverse=false){
 if(j<0||j>8||g.boat)return
 let id=g.id,a=g.a,old=a.slice(),step=reverse?2:1
 // Inverse shifts move the source after undoing its rotation.
 for(let i of affected(id,j))for(let k of B){
 let x=k%4,z=Math.floor(k/4),dest=i,p=k,turn=1
 if(id==1){dest=6-Math.floor(i/3)*3+i%3;p=12-z*4+x;turn=0}
 if(id==2){dest=i-i%3+2-i%3;p=4*z+3-x;turn=0}
 if(id==4||id==10){dest=i-i%3+(i+step)%3;turn=+(id==10&&(reverse?dest:i)==j)}
 if(id==6||id==11){dest=(i+step*3)%9;turn=+(id==11&&(reverse?dest:i)==j)}
 if((id==5||id==8)&&i!=j)turn=-1
 if(turn)p=(reverse?-turn:turn)>0?x*4+3-z:(3-x)*4+z
 a[at(dest,p)]=old[at(i,k)]
 }
}
export function puzzle(id,seed=0,moves=[]){
 let g=blank(id);g.folded=true;g.print=seed
 g.a=panels[id].match(/../g).map(([t,v])=>({t:t=='_'?'':t,v:parseInt(v,16)&3,w:(parseInt(v,16)>>2)&1,old:!!(parseInt(v,16)&8)}))
 if(id==4)g.weather=1
 if(id==5)g.time=2
 for(let j of cuts(id,seed)){fold(g,j);moves.push(j)}
 // Do not offer an already working composition. Break a necessary link if the random cuts missed it.
 for(let n=0;n<42;n++){
 let ready=id==5?g.a[K(6,7)].t=='b'&&g.a[K(6,3)].t=='t':id==7?[K(2,9),K(10,3),55,87,111].every(i=>g.a[i].w):send(g).one
 if(!ready)break
 let j=(4+n*7)%9
 fold(g,j);moves.push(j)
 }
 return g
}
export function cuts(id,seed){
 if(id==0||id==10)seed++;let v=seed*419+id*353+72
 return Array.from({length:4+id%5+seed%4},()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return (v>>>10)%9})
}
