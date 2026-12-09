(function(root){
const T=3,RW=7,NR=4,G=RW*NR+1;
function layout(seed){let s=seed%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;
const map=new Array(G*G).fill(1);
// 4x4 habitaciones de 6x6 con muebles en el centro
for(let a=0;a<NR;a++)for(let b=0;b<NR;b++){const x0=1+a*RW,z0=1+b*RW;
for(let z=0;z<RW-1;z++)for(let x=0;x<RW-1;x++){const core=x>=1&&x<=4&&z>=1&&z<=4;map[(z0+z)*G+x0+x]=(core&&r()<.14)?1:0}}
const door=(a,b,c,d)=>{if(c>a){const x=RW*(a+1),z=1+b*RW+Math.floor(r()*5);map[z*G+x]=0;map[(z+1)*G+x]=0}
else if(c<a)door(c,d,a,b);else if(d>b){const z=RW*(b+1),x=1+a*RW+Math.floor(r()*5);map[z*G+x]=0;map[z*G+x+1]=0}else door(c,d,a,b)};
const vis=new Set(['0,0']),st=[[0,0]];
while(st.length){const[a,b]=st[st.length-1];
const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>[a+i,b+j]).filter(([c,d])=>c>=0&&d>=0&&c<NR&&d<NR&&!vis.has(c+','+d));
if(!nb.length){st.pop();continue}const[c,d]=nb[Math.floor(r()*nb.length)];vis.add(c+','+d);door(a,b,c,d);st.push([c,d])}
for(let k=0;k<6;k++){const a=Math.floor(r()*(NR-1)),b=Math.floor(r()*NR);if(r()<.5)door(a,b,a+1,b);else door(b,a,b,a+1)}
const seen=new Set([G+1]),qq=[G+1];while(qq.length){const i=qq.pop();for(const j of[i+1,i-1,i+G,i-G])if(map[j]===0&&!seen.has(j)){seen.add(j);qq.push(j)}}
const td=i=>Math.hypot(i%G-1,Math.floor(i/G)-1),pool=[];map.forEach((v,i)=>{if(!v&&seen.has(i)&&td(i)>2)pool.push(i)});
for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
let ex=pool[0];pool.forEach(i=>{if(td(i)>td(ex))ex=i});
const used=new Set([ex]),take=m=>{const i=pool.find(j=>!used.has(j)&&td(j)>m);used.add(i);return i},P=i=>({x:(i%G)*T+T/2,z:Math.floor(i/G)*T+T/2});
const TY=['chico','mutante','fuerza','pedo','vel','rata'],pots=[],peds=[],mons=[],traps=[];
for(let k=0;k<24;k++)pots.push({id:k,ty:TY[k%6],...P(take(2))});
for(let k=0;k<4;k++)peds.push({id:k,...P(take(9))});
for(let k=0;k<7;k++)mons.push({k:k<4?0:1,...P(take(10))});
for(let k=0;k<14;k++)traps.push({id:k,ty:k%2,...P(take(4))});
return{map,pots,peds,mons,traps,exit:P(ex)}}
function hit(map,x,z,r){for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const i=Math.floor((z+b)/T)*G+Math.floor((x+a)/T);if(map[i]!==0)return i}return -1}
root.Maze={T,G,layout,hit};if(typeof module!='undefined')module.exports=root.Maze})(typeof window!='undefined'?window:globalThis);
