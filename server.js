const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),M=require('./public/maze.js');
const PUB=path.join(__dirname,'public'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript'};
const srv=http.createServer((q,s)=>{let u=q.url.split('?')[0];if(u=='/')u='/index.html';const f=path.join(PUB,path.normalize(u));
if(!f.startsWith(PUB)){s.writeHead(403);return s.end()}
fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('404')}s.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});s.end(d)})});
const wss=new WebSocketServer({server:srv,path:'/ws'}),rooms={};let nid=1;
const bc=(R,o,ex)=>{const s=JSON.stringify(o);R.ps.forEach((p,id)=>{if(id!==ex&&p.ws.readyState==1)p.ws.send(s)})};
function room(n){if(rooms[n])return rooms[n];const seed=Math.floor(Math.random()*1e9),L=M.layout(seed);
const R={n,seed,map:L.map.slice(),ps:new Map(),taken:new Set(),solved:new Set(),brk:[],mons:L.mons.map(m=>({x:m.x,z:m.z,ry:0,st:0,dir:0,wt:0,sp:m.k?3:1.7}))};
R.iv=setInterval(()=>tick(R),50);return rooms[n]=R}
function tick(R){const now=Date.now();
R.mons.forEach(m=>{if(m.st>0){m.st-=.05;return}let b=null,bd=18;
R.ps.forEach(p=>{if(p.e=='rata')return;const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<bd){bd=d;b=p}});
let ax,az;if(b){ax=(b.x-m.x)/bd;az=(b.z-m.z)/bd}else{m.wt-=.05;if(m.wt<=0){m.wt=2;m.dir=Math.random()*6.28}ax=Math.sin(m.dir);az=Math.cos(m.dir)}
const nx=m.x+ax*m.sp*.05,nz=m.z+az*m.sp*.05;
if(M.hit(R.map,nx,m.z,.4)<0)m.x=nx;else m.wt=0;if(M.hit(R.map,m.x,nz,.4)<0)m.z=nz;else m.wt=0;
m.ry=Math.atan2(ax,az);
if(b&&bd<.9&&now>b.inv){b.inv=now+4000;m.st=3;b.ws.send(JSON.stringify({t:'die'}))}});
const p={};R.ps.forEach((v,id)=>p[id]=[v.x,v.z,v.y,v.e]);
bc(R,{t:'st',p,m:R.mons.map(m=>[m.x,m.z,m.ry,m.st>0?1:0])})}
wss.on('connection',(ws,req)=>{
const n=(new URL(req.url,'http://x').searchParams.get('room')||'lobby').replace(/[^\w-]/g,'').slice(0,20)||'lobby',R=room(n),id=String(nid++);
const P={ws,x:4.5,z:4.5,y:0,e:0,inv:Date.now()+4000};
ws.send(JSON.stringify({t:'init',id,seed:R.seed,players:[...R.ps.keys()],taken:[...R.taken],solved:[...R.solved],brk:R.brk}));
R.ps.set(id,P);
ws.on('message',d=>{let m;try{m=JSON.parse(d)}catch(e){return}
if(m.t=='s'){P.x=+m.x||0;P.z=+m.z||0;P.y=+m.y||0;P.e=m.e||0}
else if(m.t=='drink'){R.taken.add(m.id);bc(R,{t:'taken',id:m.id})}
else if(m.t=='ans'&&!R.solved.has(m.id)){R.solved.add(m.id);bc(R,{t:'solved',id:m.id,keys:R.solved.size})}
else if(m.t=='brk'){if(R.map[m.i]===1){R.map[m.i]=0;R.brk.push(m.i);bc(R,{t:'brk',i:m.i},id)}}
else if(m.t=='fart'){R.mons.forEach(q=>{if(Math.hypot(q.x-P.x,q.z-P.z)<7)q.st=4});bc(R,{t:'fart',x:P.x,z:P.z},id)}
else if(m.t=='sig'){const q=R.ps.get(m.to);if(q)q.ws.send(JSON.stringify({t:'sig',from:id,d:m.d}))}
else if(m.t=='win')bc(R,{t:'win'})});
ws.on('close',()=>{R.ps.delete(id);bc(R,{t:'leave',id});if(!R.ps.size){clearInterval(R.iv);delete rooms[n]}})});
srv.listen(process.env.PORT||3000,()=>console.log('Backrooms listo'));
