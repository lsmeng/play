// Inner edge centre lines. The same paths drive the deck cut, metalwork and solver.
const arc=Array.from({length:17},(_,i)=>{
 let a=-Math.PI/2+i*Math.PI/22
 return [Math.round(336*Math.cos(a)),354+Math.round(336*Math.sin(a))]
})
// pivot distance, wall profile, sling return path, interior rails
const plans=[
 [148,[[0,18],[125,18],[205,42],[264,98],[289,180],[289,717],[263,779]],[[210,633],[151,754],[213,720],[210,633]]],
 [166,[...arc,[231,627],[225,733],[206,806]],[[153,645],[115,739],[170,693],[153,645]]],
 [137,[[0,47],[194,47],[295,148],[295,553],[334,601],[334,733],[233,805]],[[230,620],[161,720],[242,682],[230,620]], [[-95,520,-38,554,8],[95,520,38,554,8]]],
 [180,[[0,25],[82,25],[298,166],[358,382],[308,545],[278,776]],[[275,598],[160,745]], [[-325,450,-168,525,9,1],[325,450,168,525,9,1]]],
 [154,[[0,8],[168,64],[299,160],[299,330],[268,390],[268,575],[318,620],[318,730],[216,785]],[[229,581],[160,700],[227,664],[229,581]],[[0,192,0,391,11]]],
 [132,[[0,52],[272,52],[289,180],[263,407],[277,702],[219,818]],[[119,602],[163,742],[202,629]], [[-88,270,-99,460,7],[88,270,99,460,7]]],
 [159,[[0,19],[155,77],[305,172],[268,281],[321,486],[295,657],[255,775]],[[230,562],[172,665],[208,703]],[]],
 [174,[[0,48],[269,48],[304,193],[304,548],[350,612],[350,738],[241,824]],[[258,641],[134,750],[252,750],[258,641]]],
 [141,[[0,16],[135,16],[302,161],[356,376],[314,628],[268,762]],[[266,538],[157,685],[241,671],[266,538]]],
 [162,[[342,500],[306,638],[238,731],[221,804]],[[214,617],[116,715],[199,684],[214,617]]]
]
export const layouts=plans.map(([pivot,wall,sling,extras=[]],i)=>{
 wall.push([pivot,863])
 let lines=[],reverse=i===9
 function join(path,d,r,spring){
  for(let j=1;j<path.length;j++){
   let [x,y]=path[j-1],[X,Y]=path[j]
   lines.push([x*d,y,X*d,Y,r,spring&&j===1?1:0])
  }
 }
 for(let d of [-1,1]){join(wall,d,9);join(sling,d,10,true)}
 if(reverse)lines.push(...lines.map(([x,y,X,Y,r,o])=>[x,1000-y,X,1000-Y,r,o]))
 lines.push(...extras)
 let side=reverse?wall.slice(1).reverse().map(([x,y])=>[x,1000-y]).concat(wall):wall
 let start=reverse?330:185
 function width(y){
  for(let j=1;j<side.length;j++){
   let [X,Y]=side[j]
   if(y<=Y){
    let [x,v]=side[j-1]
    return Y===v?X:x+(y-v)*(X-x)/(Y-v)
   }
  }
  return pivot
 }
 return {pivot,side,wall,sling,lines,extras,reverse,width,start,launch:Math.min(265,width(start)-30)}
})
export function chute(l,t){
 let a=layouts[l],y=845-(845-a.start)*t
 return [a.width(y)+26+(a.launch-a.width(a.start)-26)*t**9,y]
}

export function height(s,y){
 if(s.level===7)return 66*(1-(s.depth||0))*Math.min(1,Math.max(0,(731-y)/90))
 return 0
}
