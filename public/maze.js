(function(root){
const T=3,N=16,G=2*N+1;
function layout(seed){let s=seed%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;
const map=new Array(G*G).fill(1);map[G+1]=0;const st=[[1,1]];
while(st.length){const[x,z]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>{const X=x+a,Z=z+b;return X>0&&Z>0&&X<G-1&&Z<G-1&&map[Z*G+X]});
if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(r()*nb.length)];map[(z+b/2)*G+x+a/2]=0;map[(z+b)*G+x+a]=0;st.push([x+a,z+b])}
// salas abiertas con pilares (estilo backrooms)
for(let k=0;k<16;k++){const w=3+Math.floor(r()*5),h=3+Math.floor(r()*4),x0=1+Math.floor(r()*(G-2-w)),z0=1+Math.floor(r()*(G-2-h));
for(let z=z0;z<z0+h;z++)for(let x=x0;x<x0+w;x++)map[z*G+x]=(w>=5&&x%2==0&&z%2==0&&r()<.7)?1:0}
for(let k=0;k<80;k++){const x=1+Math.floor(r()*(G-2)),z=1+Math.floor(r()*(G-2));if((x+z)%2==1)map[z*G+x]=0}
const td=i=>Math.hypot(i%G-1,Math.floor(i/G)-1),pool=[];map.forEach((v,i)=>{if(!v&&td(i)>2)pool.push(i)});
for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
let ex=pool[0];pool.forEach(i=>{if(td(i)>td(ex))ex=i});
const used=new Set([ex]),take=m=>{const i=pool.find(j=>!used.has(j)&&td(j)>m);used.add(i);return i},P=i=>({x:(i%G)*T+T/2,z:Math.floor(i/G)*T+T/2});
const TY=['chico','mutante','fuerza','pedo','vel','rata'],pots=[],peds=[],mons=[];
for(let k=0;k<24;k++)pots.push({id:k,ty:TY[k%6],...P(take(2))});
for(let k=0;k<4;k++)peds.push({id:k,...P(take(9))});
for(let k=0;k<7;k++)mons.push({k:k<4?0:1,...P(take(10))});
return{map,pots,peds,mons,exit:P(ex)}}
function hit(map,x,z,r){for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const i=Math.floor((z+b)/T)*G+Math.floor((x+a)/T);if(map[i]!==0)return i}return -1}
root.Maze={T,G,layout,hit};if(typeof module!='undefined')module.exports=root.Maze})(typeof window!='undefined'?window:globalThis);
