// The first board a newcomer sees: a lost fight that one move turns around.
// Only the placement lives here. Every blow is resolved by the ordinary rules.
export const hero=1,goal=25
const army=[[2,36,3],[5,22,1],[1,23,1],[11,24,1]]
const foes=[[9,1],[9,0],[10,10],[8,4]]
export const opening=()=>({c:4,w:0,mode:'opening',seed:1,seal:-1,army:army.map(([k,p,s],i)=>({k,p,s,id:i+1})),next:5,gold:0,roll:0,perks:[],shop:[],order:-1,risk:false,loss:0,round:0,prestige:0,moved:false})
export const enemies=()=>foes.map(([k,p],i)=>({k,p,s:1,id:-1-i,boss:!i}))
export const strength=1.3
