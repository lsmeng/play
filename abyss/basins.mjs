const {sin,cos,abs,exp}=Math
export const ice=(x,z)=>25+3*sin(x*.052+cos(z*.16))+2*cos(z*.19+x*.066)+.63*sin(z*.8)*cos(.56*x)+.38*cos(.98*z+.47*x)
export function relief(i,x,z,a){
 switch(i){
  case 17:return a*.45+22*(1-Math.exp(-((x/134)**2)))+7*cos(z*.021)
  case 16:return a+12*(1+Math.tanh((abs(x+35*cos(z*.047))-90)/24))
  case 15:return a+20*(1-Math.exp(-((x/111)**2)))
  case 14:return a+18*abs(sin(z*.017+x*.032))**7
  case 13:return a+8*(1+cos(x*.044))*Math.min(1,abs(x)/72)
  case 12:return a*.68-4*exp(-(((z-258)/10)**2))
  case 11:return a+10*exp(-((x/46)**2))+3*sin(x*.044+z*.08)
  case 10:return a+11*abs(cos(x*.061+sin(z*.01)))**4
  case 9:return a*.73+22*exp(-(((Math.hypot(x,z)-153+sin(x*.08)*5)/31)**2))
  case 8:return a+9*Math.tanh((abs(x)-50)/18)+6
  case 7:return a*.65+12*abs(sin(x*.03)*cos(z*.034))**4
  case 6:return a+17*(1+sin(z*.024+x*.047))**2*.48
  case 5:return a+24*Math.tanh((abs(x-90*sin(z*.02))-50)/25)+19
  case 4:return a+Math.min(1,Math.max(0,(abs(x)-15)/25))*8*sin(z*.041)
  case 3:return a*.34+12*(.5+.5*sin(z*.046+sin(x*.052)))**3
  case 2:return a+15*(1+Math.tanh((x-55*sin(z*.024))/12))
  case 1:return a*.65-4+3*cos(z*.063+x*.012)
 }
 return a
}
