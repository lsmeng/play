import {moves,apply,solve} from './rules.mjs'
export class Game{
 constructor({p,r=0,id=-1,n,limit=false,history=[],daily='',story=-1,helped=false}) {
  this.helped=helped; this.story=story; this.init=p; this.p=p; this.r=r; this.id=id; this.limit=limit;this.daily=daily
  this.n=n??solve(p,r)?.length;this.history=[]
  for(let m of history)if(!this.go(m))throw Error('illegal move')
 }
 get count(){return this.history.length}
 get budget(){return this.n+(this.story===4?6:0)}
 get result(){return this.p[0]===13?'win':this.limit&&this.count>=this.budget?'lose':''}
 get legal(){return this.result?[]:moves(this.p,this.r)}
 go(m){
  if(!this.legal.some(a=>''+m===''+a))return false
  this.history.push(m);this.p=apply(this.p,m);return true
 }
 undo(){this.history.pop();this.p=this.history.reduce(apply,this.init)}
 hint(){let path=solve(this.p,this.r);return path&&(!this.limit||path.length+this.count<=this.budget)?path[0]:null}
 data(){let {init:p,id,r,n,story,limit,daily,history}=this;return {p,id,r,n,story,helped:this.helped,limit,daily,history:history.slice()}}
}
