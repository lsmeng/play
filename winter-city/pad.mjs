export function pad(action,back){
 let prev=[],key='',last=0,used=false
 function focus(b){
 if(!b)return
 document.querySelector('.pad')?.classList.remove('pad')
 b.classList.add('pad');key=b.dataset.a;b.scrollIntoView({block:'nearest'})
 }
 function move(d){
 let list=[...document.querySelectorAll('button[data-a]')]
 if(!list.length)return
 let i=list.findIndex(b=>b.dataset.a===key)
 if(i<0){focus(list[0]);return}
 const pt=b=>{let p=b.getBoundingClientRect();return [p.left+p.width*.5,p.top+p.height*.5]}
 let [x,y]=pt(list[i]),[h,v]=[[0,-1],[0,1],[-1,0],[1,0]][d]
 let min=Infinity,row
 for(let b of list){
 let [a,t]=pt(b);a-=x;t-=y
 let score=Math.abs(a*h+t*v)+Math.abs(a*v-t*h)*2.1
 if(a*h+t*v>8&&score<min){row=b;min=score}
 }
 focus(row||list[(i+(d%2?1:-1)+list.length)%list.length])
 }
 function tick(t){
 requestAnimationFrame(tick)
 const g=navigator.getGamepads?.()?.[0];if(!g)return
 let down=g.buttons.map(x=>x.pressed)
 for(let i=0;i<4;i++)down[12+i]||=g.axes[i<2?1:0]*(i%2?1:-1)>.62
 let dir=down.slice(12,16).indexOf(true)
 if(dir>=0&&(!prev[dir+12]||t-last>240)){move(dir);last=t}
 const before=prev,hit=i=>down[i]&&!before[i];prev=down
 if(hit(0)){
 let b=document.querySelector('.pad')
 if(b)b.click();else move(1)
 }
 if(hit(1)||hit(9))back()
 if(hit(2))document.querySelector('[data-a="clean"]')?.click()
 if(hit(3))document.querySelector('[data-a="task"]')?.click()
 if(hit(5))document.querySelector('[data-a="night"]')?.click()
 let btn=document.querySelector('[data-a="'+key+'"]')
 if(btn&&!btn.classList.contains('pad'))focus(btn)
 }
 window.addEventListener('pointerdown',()=>{key='';document.querySelector('.pad')?.classList.remove('pad')})
 requestAnimationFrame(tick)
}
