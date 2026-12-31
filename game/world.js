// Khu phố: nhà, cây, xe, bảng hiệu, và dáng người / robot / AI ánh sáng.
const base=new Batch(false),stat=new City(),room=new Batch(false),dyn=new Batch(true),ghost=new Batch(true),ghostStat=[];
let block=[];const wall=(x,z,w,d)=>block.push([x-w/2,x+w/2,z-d/2,z+d/2]);
const PLACES={ // chỗ đứng để giao dịch
 city:{x:-34,name:'Nhà Thành Phố',seller:'so'},may:{x:-18,name:'Quán Mây',seller:'may'},lua:{x:-2,name:'Lụa Thời Trang',seller:'lua'},lot:{x:14,name:'Lô đất của bạn'},xuong:{x:31,name:'Xưởng Chung',seller:'thep'}};
/* bảng hiệu vẽ chung một tấm */
const SG={},ac=document.createElement('canvas');ac.width=2048;ac.height=2048;
function signs(){const g=ac.getContext('2d');g.clearRect(0,0,2048,2048);let i=0;
 const S=(k,t,bg,fg,sub)=>{const x=(i%2)*1024,y=Math.floor(i/2)*128;i++;SG[k]=[x/2048+.001,y/2048+.001,.498,.0605];g.fillStyle=bg;g.fillRect(x,y,1024,128);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='700 '+(sub?62:80)+'px "Be Vietnam Pro",system-ui,sans-serif';g.fillText(t,x+512,y+(sub?48:68),980);if(sub){g.font='500 32px "Be Vietnam Pro",system-ui,sans-serif';g.fillText(sub,x+512,y+100,980)}};
 S('city','Nhà Thành Phố','#23343c','#fff3dc','Quỹ chung · Việc công');S('may','Quán Mây','#0b6f6b','#fff','Nước mát · Trà · Cà phê');S('lua','Lụa Thời Trang','#b5344a','#fff','Áo mới mỗi ngày');S('xuong','Xưởng Chung','#c9781c','#fff','Làm ca · Bán sỉ');
 S('lot0','Lô đất trống','#fbf8f2','#20262b','Dựng tiệm của bạn ở đây');S('lot1','Tiệm Của Bạn','#d8432b','#fff');S('b1','Cùng nhau xây phố','#123c46','#a8fff2');S('b2','AI · Con người · Kinh tế','#4b1f4a','#ffd9f2');
 // hai màn hình ánh sáng, vẽ tự do
 for(let k=0;k<4;k++){const x=k*512,y=512,c='#8ff6f0';SG['h'+k]=[x/2048+.001,y/2048+.001,.248,.248];g.fillStyle='rgba(60,220,220,.24)';g.fillRect(x+4,y+4,504,504);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(x+10,y+10,492,492);g.lineWidth=4;g.fillStyle=c;
 if(k==0){for(let b=0;b<8;b++)g.fillRect(x+60+b*50,y+420-b*32-(b%3)*24,30,b*32+(b%3)*24+20);g.beginPath();for(let b=0;b<8;b++)g.lineTo(x+75+b*50,y+350-b*34);g.stroke()}
  if(k==1){g.beginPath();g.arc(x+256,y+230,120,0,7);g.stroke();for(let r=-2;r<3;r++){g.beginPath();g.ellipse(x+256,y+230,Math.abs(r)*52+6,120,0,0,7);g.stroke();g.beginPath();g.moveTo(x+140,y+230+r*46);g.lineTo(x+372,y+230+r*46);g.stroke()}g.fillRect(x+90,y+420,332,10);g.fillRect(x+140,y+450,232,10)}
  if(k==2){g.beginPath();g.arc(x+256,y+130,52,0,7);g.stroke();g.beginPath();g.moveTo(x+150,y+400);g.quadraticCurveTo(x+160,y+210,x+256,y+206);g.quadraticCurveTo(x+352,y+210,x+362,y+400);g.stroke();for(let b=0;b<5;b++)g.fillRect(x+50,y+60+b*44,60+b*9,10);g.fillRect(x+60,y+440,390,10)}
  if(k==3){const p=[[120,120],[380,110],[256,250],[110,380],[400,370]];p.forEach(a=>p.forEach(b=>{g.beginPath();g.moveTo(x+a[0],y+a[1]);g.lineTo(x+b[0],y+b[1]);g.globalAlpha=.4;g.stroke();g.globalAlpha=1}));p.forEach(a=>{g.beginPath();g.arc(x+a[0],y+a[1],24,0,7);g.fill()})}}
 // bản đồ thế giới bằng chấm, dòng chữ, vòng đo
 for(let k=0;k<2;k++){const x=k*1024,y=1024,c='#8ff6f0';SG['w'+k]=[x/2048+.001,y/2048+.001,.498,.248];g.fillStyle='rgba(50,215,215,.22)';g.fillRect(x+4,y+4,1016,504);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(x+10,y+10,1004,492);g.fillStyle=c;
  if(!k){for(let a=0;a<44;a++)for(let b=0;b<18;b++){const u=a/44,v=b/18,L=(p,q,r,t)=>((u-p)/r)**2+((v-q)/t)**2<1;if(L(.2,.27,.12,.2)||L(.3,.68,.07,.26)||L(.52,.24,.09,.15)||L(.55,.6,.085,.27)||L(.74,.28,.17,.2)||L(.86,.74,.06,.12)){g.beginPath();g.arc(x+60+a*21,y+60+b*22,7,0,7);g.fill()}}}
  else{for(let i=0;i<3;i++){g.lineWidth=16;g.globalAlpha=.35;g.beginPath();g.arc(x+180+i*320,y+190,95,0,7);g.stroke();g.globalAlpha=1;g.beginPath();g.arc(x+180+i*320,y+190,95,-1.57,1+i*1.3);g.stroke()}for(let i=0;i<5;i++)g.fillRect(x+80,y+340+i*30,860-((i*197)%420),10)}}
 // bảng neon đứng
 [['TRÀ','#ff5fa8'],['PHỞ','#ffb347'],['SÁCH','#5ff0ff'],['NHẠC','#c58bff'],['HOA','#ff7a6a'],['MẠCH','#6dffb8'],['ĂN ĐÊM','#ffd24a'],['TRÍ TUỆ','#5fb8ff']].forEach(([t,c],k)=>{const x=k*256,y=1536;SG['n'+k]=[x/2048+.001,y/2048+.001,.123,.248];g.fillStyle='#0c141b';g.fillRect(x,y,256,512);g.strokeStyle=c;g.lineWidth=9;g.strokeRect(x+16,y+16,224,480);g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';const L=t.includes(' ')?t.split(' '):[...t],n=L.length,sz=t.includes(' ')?78:Math.min(150,430/n);g.font='700 '+sz+'px "Be Vietnam Pro",system-ui,sans-serif';L.forEach((q,i)=>g.fillText(q,x+128,y+256+(i-(n-1)/2)*(440/Math.max(n,2.4)),200))});
 atlas(ac)}
const NEON=[[1,.25,.55],[1,.6,.2],[.25,.9,1],[.65,.4,1],[1,.35,.3],[.3,1,.65],[1,.75,.25],[.3,.6,1]];
const neon=(k,x,y,z,ry=0,s=1)=>{B('box',x,y,z,1.5*s,3*s,.16,0xffffff,7,SG['n'+k],ry);lampsAt.push([x+Math.sin(ry)*1.2,y-1.2*s,z+Math.cos(ry)*1.6,2.4,...NEON[k]])};
// tháp kiểu mới: thân xám nhiều gân đứng, đỉnh vát
function spire(x,z,w,h,d,c,lean=0){B('box',x,h/2,z,w,h,d,c,1,[1.3,3.6,Math.round(rnd()*90),.5],0,0,lean*.02);const k=Math.round(w/1.9);for(let i=0;i<=k;i++){const u=i/k-.5;B('box',x+u*w,h/2+1+Math.abs(u)*3*lean,z+d/2+.35,.42,h+2,.9,hex(c).map(v=>v*1.25),0,[0],0,0,lean*.02)}B('box',x,h+1.6,z,w*.98,5,d*.9,hex(c).map(v=>v*.95),0,[.1],0,0,.34*(lean||1))}
function arch(x,z,R=9,D=9){for(let i=0;i<22;i++){const a=(i+.5)/22*Math.PI,cx=x-Math.cos(a)*R,cy=Math.sin(a)*R*.72;for(let j=0;j<4;j++){const q=1-j*.13;B('box',x+(cx-x)*q,cy*q,z+j*2.1-D/2,.7,R*.17,2.2,[0xe9ecea,0xdfe4e3,0xd2dad9,0xc5cfcf][j],10,[.12],0,0,Math.atan2(Math.cos(a)*.72,Math.sin(a))-Math.PI/2)}}
 B('box',x,2.6,z-D/2-1,R*1.5,5.2,.3,0xa8f0ea,6)}
signs();document.fonts?.load('700 40px "Be Vietnam Pro"','ạ').then(signs).catch(()=>{});
const B=(k,x,y,z,w,h,d,c,m=0,q,ry=0,rx=0,rz=0)=>cur.add(k,T(x,y,z,ry,rx,rz,w,h,d),c,m,q);let cur=stat;
const lampsAt=[];
for(const k of['tiem','lau'])MAU[k]=new Mau(b64f(MAUD[k].v,Float32Array),b64f(MAUD[k].i,Uint16Array),'vatlieu/'+k+'.webp','vatlieu/'+k+'_n.webp');
// tán lá: tấm cành cây có lá thật, gốc cành ở dưới
{const q=(u)=>{const v=[],s=[[-.5,0],[.5,0],[.5,1],[-.5,1]];s.forEach(([x,y])=>v.push(x,y,0,0,0,1,u+(x+.5)*.5,1-y));return v};MAU.la1=new Mau(new Float32Array(q(0)),new Uint16Array([0,1,2,0,2,3]),'vatlieu/la.webp');MAU.la2=new Mau(new Float32Array(q(.5)),new Uint16Array([0,1,2,0,2,3]),'vatlieu/la.webp')}
// một mặt tường gồm nhiều ô, quay mặt về hướng ry (0 là phía nam)
function mat(k,x,z,ry,w,n,y,h,c,awn,dep=.6){const s=w/n;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*s;MAU[k].add(mul(T(x+Math.cos(ry)*u,y,z-Math.sin(ry)*u,ry),T(0,0,-dep*s,-Math.PI/2,0,0,s,h,s)),c,30,[awn?1:0])}}
// nhà gạch ở xa: hộp đắp ảnh tường thật
function brick(x,z,w,d,fl,c,bw=4.2,fh=4.1){const nw=Math.max(1,Math.round(w/bw)),h=fl*fh;B('box',x,h/2,z,w,h,d,c,19,[w/nw,fh,w,d]);B('box',x,h+.25,z,w+.5,.5,d+.5,0xcfc6b8,17);B('box',x,fh+.02,z,w+.3,.22,d+.3,0xcfc6b8,17);B('box',x,.3,z,w+.2,.6,d+.2,0x9b958c,17);B('box',x+w*.22,h+1.4,z-1,w*.25,2.2,d*.3,0xb3aba0,17);B('cyl',x-w*.25,h+1.3,z,.9,1.8,.9,0x8b8f92,10,[.2])}
function tree(x,z,s=1,col=0x5f8a3a){CAY.push([x,z]);const cx=x,cy=3.6*s,cz=z,tn=hex(col),tl=[.75+tn[0]*3.2,.75+tn[1]*1.7,.8];B('cyl',x,1.35*s,z,.26*s,2.7*s,.26*s,0xffffff,15);for(let i=0;i<5;i++){const a=i*1.26+x,L=(1.3+rnd()*.5)*s;B('cyl',x+Math.cos(a)*.42*s,3*s,z+Math.sin(a)*.42*s,.09*s,L,.09*s,0xffffff,15,[0],-a,0,-.62)}
 for(let i=0;i<30;i++){const a=i*2.4+rnd()*.6,p=i/30,el=-.35+p*1.75,r=(.25+rnd()*.35)*s,k=(1.5+rnd()*.75)*s,l=rnd()*.35+.75;MAU[i%2?'la1':'la2'].add(T(cx+Math.sin(a)*r*Math.cos(el*.6),(2.5+p*1.25)*s,cz+Math.cos(a)*r*Math.cos(el*.6),a+(rnd()-.5)*.5,(1.25-p*1.25)+(rnd()-.5)*.35,(rnd()-.5)*.6,k*1.05,k*1.15,1),[tl[0]*l,tl[1]*l,tl[2]*l],31,[cx,cy,cz])}}
function planter(x,z,w=2.2){B('box',x,.3,z,w,.6,w*.8,0xd8d2c6,17);B('box',x,.6,z,w+.12,.08,w*.8+.12,0xc4bdb0,17);B('box',x,.6,z,w-.3,.06,w*.8-.3,0x46382c);tree(x,z);for(let i=0;i<7;i++)B('leaf',x+(rnd()-.5)*w*.75,.78,z+(rnd()-.5)*w*.55,.45,.4,.45,[0x6f9a3c,0xd8703a,0xe3b23c,0x4e8242][i%4],8);wall(x,z,w,w*.8)}
function bench(x,z,ry=0){for(let i=0;i<4;i++)B('box',x,.46,z-.2+i*.13,1.9,.05,.1,0xffffff,16);for(let i=0;i<3;i++)B('box',x,.66+i*.13,z+.3,1.9,.1,.04,0xffffff,16);for(const s of[-.8,.8]){B('box',x+s,.23,z,.07,.46,.5,0x2c3236);B('box',x+s,.7,z+.33,.07,.5,.05,0x2c3236)}wall(x,z+.05,1.9,.7)}
function lamp(x,z){B('cyl',x,2.3,z,.11,4.6,.11,0x2c3236,10,[.12]);B('cyl',x,.15,z,.34,.3,.34,0x2c3236);B('box',x,4.6,z,1.5,.09,.12,0x2c3236);for(const s of[-.62,.62])B('rb',x+s,4.5,z,.42,.14,.3,0xffdca0,3,[2.6,1]);lampsAt.push([x,4.2,z,2.6]);wall(x,z,.3,.3)}
const camBlock=[];function umbrella(x,z,c){camBlock.push([x,z]);B('cyl',x,1.25,z,.06,2.5,.06,0xf4efe6);for(let i=0;i<8;i++){const a=i*Math.PI/4;B('box',x+Math.sin(a)*.72,2.36,z+Math.cos(a)*.72,1.13,.04,1.5,i%2?0xf6efe2:c,0,[0],a,.3)}B('cyl',x,.74,z,1.1,.05,1.1,0xf4efe6,0,[.4]);B('cyl',x,.37,z,.08,.74,.08,0x2c3236);
 for(const s of[-1,1]){B('rb',x+s*.95,.45,z,.45,.08,.45,c);B('box',x+s*1.15,.75,z,.05,.55,.42,c);for(const e of[-1,1])for(const f of[-1,1])B('box',x+s*.95+e*.18,.22,z+f*.18,.04,.44,.04,0x2c3236)}B('cyl',x+.2,.83,z+.1,.09,.13,.09,0xffffff);wall(x,z,2.4,1)}
function tower(x,z,w,h,d,c,fh=3.2,ww=1.6,top=1){B('box',x,h/2,z,w,h,d,c,1,[ww,fh,Math.round(rnd()*90),.6]);B('box',x,h+.25,z,w+.3,.5,d+.3,hex(c).map(v=>v*.7));if(top){B('box',x+w*.1,h+1.6,z,w*.4,2.6,d*.4,0x8d9296);B('cyl',x-w*.2,h+3,z,.14,5.4,.14,0x8d9296)}
 if(h>34){for(const s of[-1,1])B('box',x+s*w*.5,h/2,z+d*.5,.5,h+1,.5,hex(c).map(v=>v*1.1))}}
// nhà cao tầng bốn kiểu: 0 kính, 1 chung cư ban công, 2 giật cấp, 3 văn phòng gờ ngang
function noc(x,z,w,h,d,c){const t=.22,H=h+.55;B('box',x,H,z+d/2-t/2,w,1.1,t,c,17);B('box',x,H,z-d/2+t/2,w,1.1,t,c,17);for(const s of[-1,1])B('box',x+s*(w/2-t/2),H,z,t,1.1,d,c,17);B('box',x,h+.03,z,w-.3,.08,d-.3,0x8d8a84,17);
 B('box',x-w*.18,h+1.5,z-d*.12,w*.32,2.9,d*.34,0xb9b2a6,17);B('box',x-w*.18,h+3.02,z-d*.12,w*.35,.16,d*.38,0x77736c,17);for(let i=0;i<4;i++){const X=x+w*(.12+.17*(i%2)),Z=z+d*(-.2+.3*(i>>1));B('box',X,h+.62,Z,1.5,1,1.1,0xcfd2d2,0,[.2]);B('cyl',X,h+1.14,Z,.8,.08,.8,0x2f3538)}B('cyl',x-w*.3,h+1.3,z+d*.28,1.5,2,1.5,0xd3d7d8,10,[.3]);B('cyl',x-w*.18,h+5,z-d*.12,.1,4,.1,0x5d6468);B('sph',x-w*.18,h+7,z-d*.12,.22,.22,.22,0xff4a36,3,[1.4,1])}
function cao(x,z,w,h,d,c,k=0,xa=0){const sd=Math.round(rnd()*90),fh=3.5,n=Math.max(4,Math.round(h/fh)),H=n*fh,L=hex(c),sang=L.map(v=>Math.min(1,v*1.5+.12));
 if(k===0){const P=xa?0:7;if(P){B('box',x,P/2,z,w+1.6,P,d+1.6,0xd6cdbd,17);for(const s of[-1,1]){B('box',x,2.1,z+s*(d/2+.82),w*.86,3.4,.1,0x3a4a50,1,[2.6,3.9,sd,1.8]);B('box',x+s*(w/2+.82),2.1,z,.1,3.4,d*.86,0x3a4a50,1,[2.6,3.9,sd,1.8])}B('box',x,4.35,z,w+2.4,.28,d+2.4,0xf1ede4,17);B('box',x,P+.12,z,w+2,.24,d+2,0xf1ede4,17)}
  B('box',x,(H+P)/2,z,w,H-P,d,c,1,[1.75,fh,sd,1.65]);B('box',x-w*.36,(H+3)/2,z-.1,w*.24,H+3,d+.7,0xdcd6ca,17);if(!xa){const m=Math.round(w/1.75);for(let i=0;i<=m;i++){const X=x-w/2+i*w/m;for(const s of[-1,1])if(X>x-w*.22)B('box',X,(H+P)/2,z+s*(d/2+.14),.09,H-P,.28,sang,10,[.12])}const q=Math.round(d/1.75);for(let i=0;i<=q;i++)B('box',x+w/2+.14,(H+P)/2,z-d/2+i*d/q,.28,H-P,.09,sang,10,[.12]);for(let y=P+fh*5;y<H-3;y+=fh*6)B('box',x,y,z,w+.5,.5,d+.5,0xe8e3d8,17)}
  noc(x,z,w,H,d,0xd6cdbd)}
 else if(k===1){B('box',x,H/2,z,w,H,d,c,1,[w/Math.round(w/3.1),fh,sd,.8]);B('box',x,1.8,z,w+.5,3.6,d+.5,0x9c8f80,17);for(const s of[-1,1])B('box',x+s*w*.3,1.6,z+d/2+.28,w*.28,2.6,.08,0x3a4a50,1,[2.2,3.4,sd,1.8]);B('box',x,1.5,z+d/2+.28,1.9,2.9,.1,0x8a5a38,16);B('box',x,3.2,z+d/2+1,3.4,.2,1.7,0xf1ede4,17);
  if(!xa)for(let f=1;f<n;f++){const y=f*fh;B('box',x,y,z,w+.22,.2,d+.22,sang,17);for(const s of[-1,1])for(const t of s>0||w>13?[-1,1]:[0]){const X=x+t*w*.27,Z=z+s*(d/2+.68),bw=w*.36;B('box',X,y+.04,Z,bw,.18,1.36,0xefe9dd,17);B('box',X,y+.62,Z+s*.62,bw,.9,.05,0x8fb0b6,10,[.3]);B('box',X,y+1.1,Z+s*.62,bw+.06,.07,.1,0x3c4347,0,[.2]);for(const e of[-1,1])B('box',X+e*bw/2,y+.6,Z,.05,.95,1.3,0x8fb0b6,10,[.3]);if((f*7+t+s+sd)%3===0)B('leaf',X+bw*.32,y+.6,Z+s*.2,.75,.9,.6,0x5a8a3c,8);if((f*5+t+sd)%4===0)B('box',X-bw*.3,y+1.85,z+s*(d/2+.14),.85,.55,.3,0xe6e8e8,0,[.15])}}
  for(const s of[-1,1])B('box',x+s*(w/2+.02),H/2,z+d*.0,.28,H+.4,1.4,sang,17);noc(x,z,w,H,d,c)}
 else if(k===2){let y=0,W=w,D=d;const cs=[.5,.3,.2];cs.forEach((q,i)=>{const hh=Math.round(H*q/fh)*fh;B('box',x,y+hh/2,z,W,hh,D,c,1,[W/Math.round(W/2.3),fh,sd+i,.8]);if(!xa){const m=Math.round(W/2.3);for(let a=0;a<=m;a+=1)for(const s of[-1,1])B('box',x-W/2+a*W/m,y+hh/2+.3,z+s*(D/2+.12),a%m?.34:.8,hh+.6,.34,sang,17);const g=Math.round(D/2.3);for(let a=0;a<=g;a++)for(const s of[-1,1])B('box',x+s*(W/2+.12),y+hh/2+.3,z-D/2+a*D/g,.34,hh+.6,a%g?.34:.8,sang,17)}y+=hh;B('box',x,y+.3,z,W+.9,.6,D+.9,sang,17);B('box',x,y+.75,z,W+.4,.3,D+.4,0xb8ad9c,17);W*=.76;D*=.76});
  if(!xa){B('box',x,2,z+d/2+.2,3.6,4,.5,0xd9cfbd,17);B('box',x,1.6,z+d/2+.48,2.3,3,.1,0x6d4628,16)}B('hip',x,y+2.4,z,W*1.05,3.2,D*1.05,0x5f7f78,18);B('cyl',x,y+6.6,z,.24,6,.24,0xc9b27a,10,[.4]);B('sph',x,y+9.7,z,.3,.3,.3,0xff4a36,3,[1.4,1])}
 else{B('box',x,H/2,z,w,H,d,c,1,[3.1,fh,sd,1.7]);if(!xa){B('box',x,2,z,w+1.2,.01,d+1.2,c,17);for(let f=1;f<=n;f++)B('box',x,f*fh-.35,z,w+1.1,.62,d+1.1,f%2?0xefe9de:0xe2dacb,17);for(const s of[-1,1])for(const t of[-1,1])B('box',x+s*(w/2+.3),H/2,z+t*(d/2+.3),1,H,1,0xcfc5b4,17);B('box',x,3.7,z+d/2+1.6,w*.5,.24,2.8,0xf4f0e8,17);for(const s of[-1,1])B('cyl',x+s*w*.22,1.8,z+d/2+2.6,.26,3.6,.26,0xdedad2,10,[.2])}
  B('box',x+w*.12,H+2.4,z,w*.5,4.4,d*.6,c,1,[3.1,fh,sd,1.7]);noc(x,z,w,H,d,0xe2dacb);if(!xa&&sd%2)B('box',x+w*.12,H+2.8,z+d*.3+.12,w*.46,w*.07,.16,0xffffff,7,SG[sd%4<2?'b1':'b2'])}}
function shop(k,c,accent,glow){const x=PLACES[k].x,w=13.4,F=-10.05;wall(x,-14.5,w,9);const t={city:0xffffff,may:0xfff6ea,lua:0xffe9e0,xuong:0xf2ddcc}[k];
 B('box',x,3.95,-14.55,w-.5,7.9,8.5,0x4a322a);mat('tiem',x,F,0,w,3,0,3.75,accent,1,.63);mat('lau',x,F,0,w,3,3.75,4.3,t,0);
 for(const s of[-1,1])mat('lau',x+s*w/2,-14.5,s*Math.PI/2,9,2,3.75,4.3,t,0),mat('lau',x+s*w/2,-14.5,s*Math.PI/2,9,2,0,3.75,t,0);mat('lau',x,-19,Math.PI,w,3,0,8,t,0);
 B('box',x,8.2,-14.5,w+.7,.4,9.7,0xd8d0c2,17);B('box',x,7.95,-14.5,w+.4,.2,9.4,0xbfb6a8,17);B('box',x,3.78,-14.5,w+.35,.2,9.3,0xcfc6b8,17);B('box',x,.12,-9.8,w+.2,.24,.7,0xa9a298,17);
 neon(k==='city'?7:k==='may'?0:k==='lua'?4:5,x+(w/2+.75),6.4,-9.6,.0,.95);B('box',x,4.35,-9.62,9.6,1.25,.18,0xffffff,7,SG[k]);B('box',x,4.35,-9.74,9.9,1.5,.1,0x2a2320,16);
 // quầy ngoài trời
 B('box',x,.54,-7.7,4.5,1.08,.76,0xffffff,16);for(let i=0;i<6;i++)B('box',x-2.1+i*.84,.54,-7.3,.07,1,.06,0x9a8a7a,16);B('box',x,.86,-7.3,4.55,.2,.07,accent,0,[.2]);B('box',x,1.12,-7.7,4.9,.08,1.02,0xe8e2d8,17);wall(x,-7.7,4.8,1);
 for(const s of[-1,1]){B('cyl',x+s*5.4,.4,-8.9,.8,.8,.8,0xb9aa96);for(let i=0;i<5;i++)B('leaf',x+s*5.4+(rnd()-.5)*.4,1+i*.22,-8.9+(rnd()-.5)*.4,.7-i*.08,.6,.7-i*.08,0x4e8242,8);wall(x+s*5.4,-8.9,.9,.9)}
 lampsAt.push([x,3,-7.6,2.2])}
// Văn phòng chung: một phòng riêng, người và AI ánh sáng cùng làm
const OZ=-300,SEATS=[],roomLamps=[];
function desk(x,z,n,face){const w=1.55*n;B('box',x,.76,z,w,.06,1.5,0xcfc4b2,0,[.5]);for(const s of[-1,1])for(const f of[-.6,.6])B('box',x+s*(w/2-.1),.37,z+f,.06,.74,.06,0x20282d);wall(x,z,w+.1,1.6);
 for(let i=0;i<n;i++)for(const f of face){const X=x+(i-(n-1)/2)*1.5;B('box',X,1.13,z+f*.12,.78,.46,.04,0x10171b,10,[.2]);B('box',X,1.13,z+f*.145,.72,.4,.02,0xffffff,7,SG['h'+((i+(f>0?1:3))%4)],f>0?0:Math.PI);B('box',X,.86,z+f*.1,.06,.2,.06,0x20282d);B('box',X,.8,z+f*.48,.5,.02,.17,0x2a3338);
  const Z=z+f*1.12;B('rb',X,.5,Z,.52,.1,.5,0x1b2328);B('rb',X,.86,Z+f*.26,.5,.62,.09,0x1b2328,0,[.2]);B('cyl',X,.26,Z,.07,.42,.07,0x8b959a,10,[.3]);B('box',X,.06,Z,.62,.05,.07,0x20282d);B('box',X,.06,Z,.07,.05,.62,0x20282d);SEATS.push([X,Z,f>0?Math.PI:0])}}
function office(){SEATS.length=0;roomLamps.length=0;const z=OZ;B('box',0,-.1,z,24,.2,17,0x33525c,10,[.16]);B('box',0,5.3,z,24.6,.3,17.6,0x26343b);
 B('box',0,2.6,z-8.6,24.6,5.4,.3,0x3d525b);B('box',-12.15,2.6,z,.3,5.4,17.4,0x33474f);B('box',0,2.6,z+8.6,24.6,5.4,.3,0x33474f);wall(0,z-8.6,25,.5);wall(0,z+8.6,25,.5);wall(-12.15,z,.5,18);wall(12.15,z,.5,18);
 // cửa kính nhìn ra thành phố
 B('box',12.15,.35,z,.3,.7,17.4,0x26343b);B('box',12.15,4.9,z,.3,.7,17.4,0x26343b);for(let i=0;i<8;i++)B('box',12.1,2.6,z-8.4+i*2.4,.16,5,.12,0x141c20);B('box',12.1,2.2,z,.1,.09,17,0x141c20);
 for(let i=0;i<16;i++)tower(26+rnd()*42,z-52+i*7,9,14+rnd()*30,9,[0x5f7886,0x4a626f,0x7a8f99][i%3],3.3,1.6,0);B('box',55,-6,z,82,.4,170,0x2b3d47);
 // màn chiếu, ống gió, đèn thả
 B('box',-2,2.5,z-8.38,6.2,3.1,.06,0xffffff,7,SG.w1);B('box',7,2.6,z-8.38,4,2.2,.06,0xffffff,7,SG.w0);B('box',-8,2.7,z-8.38,2.2,2.2,.06,0xffffff,7,SG.h3);
 for(const x of[-6,4])B('cyl',x,4.65,z,.62,17,.62,0x6f858e,10,[.18],0,Math.PI/2);for(let i=0;i<6;i++)B('box',0,5,z-7+i*2.8,24,.22,.2,0x1c272c);
 for(const[x,q]of[[-6,-3.4],[0,-3.4],[6,-3.4],[-6,2.6],[0,2.6],[6,2.6]]){B('cyl',x,4.4,z+q,.025,1.5,.025,0x11181b);B('sph',x,3.62,z+q,.86,.4,.86,0x1a2226,10,[.2]);B('cyl',x,3.52,z+q,.7,.05,.7,0xffc98a,3,[2.6,0]);roomLamps.push([x,3.2,z+q,1.5,1,.66,.36])}
 roomLamps.push([-2,2.4,z-6.6,2.2,.25,.9,1],[8.5,2.6,z-1,2.4,.3,.7,1]);
 desk(-6.2,z-3.4,3,[1,-1]);desk(4.6,z-3.4,3,[1,-1]);desk(-6.2,z+2.6,3,[1,-1]);desk(4.6,z+2.6,3,[1,-1]);
 for(const[x,q]of[[-11.2,-7.6],[11,-7.6],[-11.2,7.6],[11,7.4]]){B('cyl',x,.35,z+q,.7,.7,.7,0x8b959a);for(let i=0;i<7;i++)B('leaf',x+(rnd()-.5)*.6,.9+i*.16,z+q+(rnd()-.5)*.6,.7,.6,.7,0x4a7f4a,8);wall(x,z+q,.8,.8)}}
let carsAt=[];
// xe thật: thân và bánh, mỗi thứ có bản gần và bản xa
for(const k in XED){const b=b64f(XED[k].v,Uint8Array),n=b.length/10,d=new DataView(b.buffer),v=new Float32Array(n*8);for(let i=0;i<n;i++){for(let j=0;j<3;j++)v[i*8+j]=d.getInt16(i*10+j*2,true)/12000,v[i*8+3+j]=d.getInt8(i*10+6+j)/127;v[i*8+6]=b[i*10+9]}MAU[k]=new Mau(v,b64f(XED[k].i,Uint16Array),0)}
const XE=['xe','xe2','banh','banh2'],DAU=[];
function car(b,x,z,yaw,c,o={}){if(b===stat){DAU.push([x,z,yaw,c]);return}const gan=!cam||Math.hypot(x-cam[0],z-cam[2])<26,H=o.h||1.1,R=T(x,.015,z,yaw);MAU[gan?'xe':'xe2'].add(mul(R,T(0,0,.08,0,0,0,.94,H,1.04)),c,32,[o.brake?1:0]);
 for(const s of[-1,1])for(const a of[1,-1])MAU[gan?'banh':'banh2'].add(mul(R,mul(T(s*.92,.375,a>0?1.625:-1.287,a>0?(o.st||0):0),mul(T(0,0,0,0,o.sp||0),T(0,0,0,s<0?Math.PI:0)))),0xffffff,32,[0]);
 if(o.taxi)b.add('rb',mul(R,T(0,1.36,-.25,0,0,0,.5,.18,.22)),0xffd040,3,[1.6,1])}
/* ---- năm khu trên một bản đồ liền, đường nối nhau ---- */
const VX=[-190,-66,66,190],HZ=[-100,13.5,110],RW2=5.5,LIM=[-199,199,-109,133];
const ZONES={thuong:{name:'Thương mại',x:-6,z:-2.6},tam:{name:'Trung tâm',x:-14,z:30},cu:{name:'Dân cư',x:-74,z:24},nghiep:{name:'Công nghiệp',x:76,z:-6},nghi:{name:'Nghỉ dưỡng',x:128,z:104}};
const zoneAt=(x,z)=>x<-66?'cu':x>66?(z<13.5?'nghiep':'nghi'):z<13.5?'thuong':'tam';
const DROPS=[];
function house(x,z,ry,c,rf,k){const M=T(x,0,z,ry),b=(g,m,col,t=0,q)=>cur.add(g,mul(M,m),col,t,q),X=(g,x,y,z,w,h,d,c,t=17,q)=>b(g,T(x,y,z,0,0,0,w,h,d),c,t,q),sd=Math.round(Math.abs(x*3+z*7))%90,tr=0xf7f3ea,go=0xffffff,kim=0x3a4146;
 // cửa sổ: hốc kính nhìn vào phòng, khung, bậu, cánh chớp gỗ
 const o_=(n,q)=>-(q+1)-(n%2?1000:0);
 const cs=(px,y,w,h,s=1,ch=1,hoa=0,zz=3.72)=>{X('box',px,y,zz*s,w,h,.06,0x4a4f50,1,[w/Math.max(1,Math.round(w/.9)),h,o_(Math.max(1,Math.round(w/.9)),sd+px*3+y),.9]);for(const e of[-1,1]){X('box',px+e*w/2,y,(zz+.05)*s,.1,h+.2,.16,tr,0);if(ch){const X0=px+e*(w/2+w*.27);X('box',X0,y,(zz+.04)*s,w*.46,h+.04,.07,ch,0,[.1]);for(let i=0;i<6;i++)X('box',X0,y-h/2+(i+.6)*h/6,(zz+.09)*s,w*.38,.05,.05,hex(ch).map(v=>v*.72),0,[.1])}}X('box',px,y+h/2+.08,(zz+.06)*s,w+.34,.16,.22,tr,0);X('box',px,y-h/2-.08,(zz+.1)*s,w+.4,.12,.34,tr,0);
   if(hoa){X('box',px,y-h/2-.26,(zz+.24)*s,w*.95,.26,.3,0x7a4a2c,16);for(let i=0;i<4;i++)X('leaf',px-w*.36+i*w*.24,y-h/2-.02,(zz+.25)*s,.36,.34,.34,[0xd8495a,0x5f8f3c,0xf0b03a,0x5f8f3c][i],8)}};
 const cb=(px,y,pz,w,h,sx)=>{X('box',sx*4.53,y,pz,.06,h,w,0x4a4f50,1,[w/2,h,o_(2,sd+pz*3+y+sx),.9]);X('box',sx*4.57,y+h/2+.07,pz,.18,.14,w+.24,tr,0);X('box',sx*4.6,y-h/2-.07,pz,.26,.1,w+.24,tr,0)};
 const cua=(px,y,zf,w=1.15)=>{X('box',px,y+1.12,zf,w,2.24,.09,go,16);for(const e of[-1,1]){X('box',px+e*w*.25,y+1.55,zf+.05,w*.34,1,.04,0xd9c3a2,16);X('box',px+e*w*.25,y+.55,zf+.05,w*.34,.7,.04,0xd9c3a2,16);X('box',px+e*(w/2+.07),y+1.2,zf+.02,.14,2.4,.16,tr,0)}X('box',px,y+2.42,zf+.02,w+.42,.18,.2,tr,0);X('sph',px+.08,y+1.05,zf+.1,.08,.08,.08,0xd8b45a,10,[.4]);X('rb',px+w/2+.4,y+1.95,zf+.12,.16,.3,.18,0xffdca0,3,[1.8,1])};
 const bon=(px,y,pz)=>{for(const e of[-1,1])X('box',px+e*.55,y+.3,pz,.08,.6,.9,kim,0);b('cyl',T(px,y+1.05,pz,0,0,Math.PI/2,.95,1.9,.95),0xdfe3e4,10,[.42]);X('cyl',px,y+1.55,pz,.4,.14,.4,0xc9ced0,10,[.4])},may_=(px,y,pz)=>{X('box',px,y,pz,.36,.62,.9,0xe8eaea,0,[.15]);b('cyl',T(px+.19*Math.sign(px),y,pz,0,0,Math.PI/2,.5,.03,.5),0x33393c)};
 const bui=(a,z0,n)=>{for(let i=0;i<n;i++)X('leaf',a+i*.72,.42,z0,.92,.8+(i%3)*.12,.8,[0x5c8a3c,0x6f9a3c,0x527f38,0xc8587a][(i*5+sd)%4],8)};
 X('box',0,.2,.1,9.4,.4,7.9,0xa09888);
 if(k===0){ // nhà trệt mái ngói có hiên
  X('box',0,1.9,0,9,3.1,7.4,c);X('box',0,3.42,0,9.3,.16,7.7,tr);b('hip',T(0,4.5,.5,0,0,0,10.6,2.1,10.2),rf,18);X('box',0,3.5,.5,10.65,.13,10.25,tr,0);X('box',0,4.95+.5,.5,4.3,.16,.26,hex(rf).map(v=>v*.7),0);
  X('box',0,.22,5,9,.36,2.9,0xc9b79c);for(const p of[-4.1,-1.3,1.55,4.1]){X('box',p,.62,5.95,.46,.5,.46,0xb7ab98);X('cyl',p,2,5.95,.27,2.8,.27,tr,0,[.1]);X('box',p,3.32,5.95,.42,.18,.42,tr,0)}for(const[p,w]of[[-2.7,2.5],[.12,2.55]]){X('box',p,1.26,5.95,w,.09,.1,tr,0);for(let i=0;i<7;i++)X('box',p-w/2+(i+.5)*w/7,.84,5.95,.07,.78,.07,tr,0)}
  for(let i=0;i<2;i++)X('box',2.85,.14-i*.06,6.65+i*.36,2,.28-i*.12,.4,0xb8ad9b);cua(2.85,.4,3.75,1.3);cs(-2.9,1.95,1.5,1.5,1,0x4d7a6c);cs(.15,1.95,1.2,1.5,1,0x4d7a6c);cs(-2.4,1.95,1.5,1.4,-1,0x4d7a6c);cs(2,1.95,1.5,1.4,-1,0x4d7a6c);for(const s of[-1,1]){cb(0,1.95,-1.6,1.4,1.4,s);cb(0,1.95,1.7,1.4,1.4,s)}
  X('box',-.9,.75,5.1,1.5,.08,.5,go,16);for(const e of[-1,1])X('box',-.9+e*.6,.56,5.1,.08,.36,.46,go,16);X('box',-.9,1.08,4.88,1.5,.4,.06,go,16);bon(3,4.6,-2.6);may_(4.75,2.3,0);bui(-4.2,7,8)}
 else if(k===1){ // nhà hai tầng hiện đại, mái bằng
  const nen=hex(c).map(v=>Math.min(1,v*1.05));X('box',0,1.95,0,9,3.2,7.4,nen);X('box',-1.1,5.2,.45,6.8,3.1,8.2,0xf4f1ea);X('box',-1.1,3.62,.5,7.1,.24,8.6,0x4a4d4f);X('box',-1.1,6.84,.5,7.4,.24,8.9,0x4a4d4f);X('box',3.45,3.6,0,2.4,.18,7.6,0xe6e0d4);
  X('box',-2.2,5.25,4.58,3.4,2.2,.08,0x4a4f50,1,[1.13,2.2,o_(3,sd+5),.9]);for(const e of[-1,1])X('box',-2.2+e*1.75,5.25,4.62,.1,2.4,.18,kim,0);X('box',-2.2,6.4,4.62,3.6,.1,.18,kim,0);for(let i=0;i<9;i++)X('box',.25+i*.2,5.2,4.68,.1,2.9,.16,go,16);
  X('box',-2.4,1.85,3.74,3.6,2.5,.08,0x4a4f50,1,[1.2,2.5,o_(3,sd+3),.9]);X('box',-2.4,3.16,3.82,3.8,.12,.2,kim,0);for(const e of[-1,1])X('box',-2.4+e*1.86,1.85,3.8,.12,2.7,.2,kim,0);cua(.55,.4,3.76,1.2);
  X('box',3,1.6,3.74,2.5,2.4,.08,0x8d9498,0,[.2]);for(let i=0;i<7;i++)X('box',3,.55+i*.35,3.8,2.5,.05,.05,0x70777b,0);X('box',3,2.92,3.8,2.8,.16,.2,kim,0);X('box',3,.06,6,2.9,.1,4.4,0xbdb6a9);
  X('box',3.45,4.12,3.66,2.4,.85,.05,0x8fb0b6,10,[.3]);X('box',3.45,4.58,3.66,2.45,.06,.1,kim,0);X('box',4.62,4.12,0,.05,.85,7.3,0x8fb0b6,10,[.3]);X('leaf',4,4.1,2.6,.9,1,.9,0x5a8a3c,8);X('leaf',3,4,2.9,.7,.8,.7,0x6f9a3c,8);X('box',2.33,4.9,1.5,.06,2.2,2,0x4a4f50,1,[1,2.2,o_(2,sd+9),.9]);
  for(let i=0;i<4;i++)b('box',T(-2.9+i*1.2,7.25,-.4,0,-.28,0,1.1,.06,1.9),0x16283f,10,[.35]);bon(1.2,6.95,-2.4);cs(-2.4,2,1.8,1.4,-1,0);cs(1.6,2,1.4,1.4,-1,0);cs(-2.4,5.3,1.8,1.3,-1,0);for(const s of[-1,1]){cb(0,2,-1.4,1.5,1.3,s)}may_(4.75,2.6,1.8);bui(-4.2,5,5)}
 else{ // nhà lầu mái ngói có ban công
  X('box',0,3.4,0,9,6.1,7.4,c);X('box',0,3.42,0,9.24,.24,7.64,tr);X('box',0,6.44,0,9.3,.18,7.7,tr);b('hip',T(0,7.6,0,0,0,0,10.5,2.3,9),rf,18);X('box',0,6.5,0,10.55,.13,9.05,tr,0);X('box',0,8.72,0,4.3,.16,.26,hex(rf).map(v=>v*.7),0);for(const s of[-1,1])for(const e of[-1,1])for(let i=0;i<9;i++)X('box',s*4.42,.75+i*.66,e*3.62,i%2?.42:.6,.36,i%2?.42:.6,tr);
  X('box',2.6,3.6,4.7,3.6,.22,2.1,tr);for(const e of[-1,1]){X('cyl',2.6+e*1.5,1.95,5.45,.26,3.1,.26,tr,0,[.1]);X('box',2.6+e*1.5,.5,5.45,.44,.3,.44,0xb7ab98)}X('box',2.6,4.62,5.68,3.6,.09,.1,kim,0);for(let i=0;i<13;i++)X('box',2.6-1.75+i*.29,4.15,5.68,.05,.9,.05,kim,0);for(const e of[-1,1]){X('box',2.6+e*1.76,4.62,4.7,.09,.09,2,kim,0);for(let i=0;i<6;i++)X('box',2.6+e*1.76,4.15,3.9+i*.3,.05,.9,.05,kim,0)}
  X('box',2.6,.2,4.8,3.6,.36,2.2,0xc9b79c);X('box',2.6,.1,6.1,2.2,.2,.5,0xb8ad9b);cua(2.6,.4,3.76,1.3);X('box',2.6,4.85,3.74,1.5,2.2,.07,0x4a4f50,1,[.75,2.2,o_(2,sd+7),.9]);for(const e of[-1,1])X('box',2.6+e*.8,4.85,3.78,.12,2.4,.16,tr,0);
  cs(-2.9,2,1.4,1.5,1,0x7a3b2c,1);cs(-.2,2,1.1,1.5,1,0x7a3b2c);cs(-2.9,5,1.4,1.4,1,0x7a3b2c,1);cs(-.2,5,1.1,1.4,1,0x7a3b2c);for(const y of[2,5]){cs(-2.4,y,1.4,1.3,-1,0x7a3b2c);cs(1.8,y,1.4,1.3,-1,0x7a3b2c);for(const s of[-1,1]){cb(0,y,-1.5,1.3,1.3,s);cb(0,y,1.5,1.3,1.3,s)}}X('box',-3,8.5,-1.4,.75,2.2,.75,0x9a6a52);X('box',-3,9.65,-1.4,.95,.14,.95,0x7a5442);may_(4.75,3.9,-.2);bui(-4.2,4.9,7)}
 for(let i=0;i<4;i++)X('tron',2.75+(i%2?.12:-.12),.03,7.3+i*.7,.62,.05,.5,0xb9b1a3);
 const c0=Math.abs(Math.cos(ry))>.7;wall(x,z,c0?9.4:7.8,c0?7.8:9.4);if(k!==1)wall(x+Math.sin(ry)*4.9+(k?2.6*Math.cos(ry):0),z+Math.cos(ry)*4.9,k?3.6:9,2.2)}

function shed(x,z,w,d,h,c,t){B('box',x,h/2,z,w,h,d,c,0,[.15]);for(let i=0;i<w/1.2;i++)B('box',x-w/2+.6+i*1.2,h/2,z+d/2+.04,.12,h,.1,hex(c).map(v=>v*.8));B('gable',x,h+.9,z,w+.6,1.8,d+.6,0x7d868a,10,[.12]);for(const s of w>18?[-1,1]:[0]){B('box',x+s*w*.24,2.1,z+d/2+.1,4.4,4.2,.12,0x3a4348);for(let j=0;j<6;j++)B('box',x+s*w*.24,.5+j*.65,z+d/2+.18,4.2,.08,.06,0x59646a)}B('box',x,h-.9,z+d/2+.14,w*.5,1,.1,t);wall(x,z,w,d)}
const crate=(x,y,z,c,ry=0)=>{B('box',x,y+1.25,z,6,2.5,2.4,c,0,[.1],ry);for(let i=0;i<9;i++)B('box',x-2.7+i*.675,y+1.25,z,.1,2.4,2.46,hex(c).map(v=>v*.78))};
function pole(x,z,ry){B('cyl',x,3.2,z,.14,6.4,.14,0x3a4247,10,[.12]);B('box',x+Math.sin(ry)*1.1,6.35,z+Math.cos(ry)*1.1,.12,.1,2.3,0x3a4247,0,[0],ry);B('rb',x+Math.sin(ry)*2.1,6.27,z+Math.cos(ry)*2.1,.3,.12,.8,0xffdca0,3,[2.6,1],ry);lampsAt.push([x+Math.sin(ry)*2.1,5.8,z+Math.cos(ry)*2.1,3.4]);wall(x,z,.3,.3)}
function land(C){cur=base;B('box',0,-.36,10,900,.2,700,0x7f8a70,12);
 for(const z of HZ)for(let i=0;i<3;i++)B('box',(VX[i]+VX[i+1])/2,-.16,z,VX[i+1]-VX[i]-11,.2,11,0x4a5056,5);
 for(const x of VX)B('box',x,-.16,(HZ[0]+HZ[1])/2,102.5,.2,11,0x4a5056,5,[0],Math.PI/2),B('box',x,-.16,(HZ[1]+HZ[2])/2,85.5,.2,11,0x4a5056,5,[0],Math.PI/2);
 for(const x of VX)for(const z of HZ)B('box',x,-.155,z,11,.2,11,0x4a5056,5,[1]);
 const grass=[[0,0,0x7c9a50],[1,0,0],[2,0,0x9b958a],[0,1,0x7c9a50],[1,1,0],[2,1,0xe3d2a6]];
 for(const[i,j,g]of grass){const x0=VX[i]+5.5,x1=VX[i+1]-5.5,z0=HZ[j]+5.5,z1=HZ[j+1]-5.5,cx=(x0+x1)/2,cz=(z0+z1)/2;if(!g){B('box',cx,-.1,cz,x1-x0,.2,z1-z0,0xb3aca0,4)}else{B('box',cx,-.12,cz,x1-x0,.2,z1-z0,g,g===0x9b958a?5+8:12);for(const z of[z0+1.7,z1-1.7])B('box',cx,-.09,z,x1-x0,.2,3.4,0xb3aca0,4);for(const x of[x0+1.7,x1-1.7])B('box',x,-.09,cz,3.4,.2,z1-z0,0xb3aca0,4)}}
 // bờ biển phía nam
 B('box',0,-.12,126,420,.2,21,0xe6d3a2,13);B('box',0,-.3,340,900,.2,410,0x1d7f8c,9);
 cur=stat;
 // đèn và cây dọc đường
 for(let i=0;i<3;i++)for(const z of HZ)for(let x=VX[i]+18;x<VX[i+1]-10;x+=26){if(!(z===13.5&&i===1))pole(x,z-6.4,0);pole(x+13,z+6.4,Math.PI)}
 for(const x of VX)for(let j=0;j<2;j++)for(let z=HZ[j]+20;z<HZ[j+1]-10;z+=28)pole(x-6.4,z,Math.PI/2),tree(x+7.4,z+13,1.05,0x5f8a3a);
 // THƯƠNG MẠI: sau dãy tiệm là các tòa cao
 for(let i=0;i<8;i++)brick(-52+i*15,-34-(i%2)*3,12.6,12.6,4+(i*5)%4,[0xffffff,0xf6e2cf,0xffe9d8,0xe9d6c9][i%4]),wall(-52+i*15,-34-(i%2)*3,12.5,13);
 for(let i=0;i<7;i++){const h=34+rnd()*46;cao(-50+i*16.6,-60,13,h,13,C[(i*5+2)%8],i%4);wall(-50+i*16.6,-60,13.4,14)}
 for(let i=0;i<7;i++)brick(-50+i*16.6,-84,12.6,11,3+i%3,[0xffffff,0xf2dcc8,0xe6d2c6][i%3]),wall(-50+i*16.6,-84,13,11);
 for(const s of[-1,1])brick(s*54.6,-13,11,17,6+s,0xffffff),wall(s*54.6,-13,11,17);
 // TRUNG TÂM: quảng trường, vòm trắng, tòa cao
 arch(-10,44,10);arch(24,44,8);wall(-10,40,16,2);wall(24,40,12,2);for(const[x,z,w,h,a]of[[-44,42,14,58,.5],[-46,70,15,72,-.5],[-20,72,15,86,.6],[8,74,16,98,-.6],[34,72,14,76,.5],[50,46,13,52,-.5],[52,84,12,44,.4],[-48,94,12,38,.4],[-22,95,13,42,-.4],[6,96,13,36,.4],[30,96,13,46,-.4]])cao(x,z,w,h,13,C[Math.abs(x)%8],Math.abs(x+z*3)%4,z>90?1:0),wall(x,z,w,14);
 for(const x of[-50,-34,-2,12,40,54])planter(x,24.5);for(const x of[-26,2,30])bench(x,26);for(const x of[-18,8,34])umbrella(x,29,[0x0e8079,0xd8432b,0xd9822b][(x+18)/26|0]);
 // DÂN CƯ
 const HC=[0xffe9c0,0xffc88f,0xd8ecf2,0xfff4e2,0xc4e2bd,0xffc2ae,0xf7dc86],RC=[0xb8492c,0x5d6a72,0x9a4a30,0x46545c];let k=0;
 for(const z of[-84,-58,-34,-7,34,60,92])for(let x=-176;x<=-80;x+=19.2){const face=z===-84||z===-34||z===34||z===92&&0?Math.PI:0;house(x,z,z===-84||z===34?Math.PI:face,HC[k%7],RC[(k*3)%4],[0,2,1][k%3]);if(k%4===1)DROPS.push([x+3,z+(z===-84||z===34?-1:z===-34?-1:1)*8.6,'nhà số '+(k+1)+' khu Dân cư']);k++;tree(x+9.4,z+5,.8+rnd()*.35,[0x5f8a3a,0x7a9a3c,0xb8803a][k%3])}
 // CÔNG NGHIỆP
 for(const[x,z,w,d,h,c,t]of[[96,-24,30,18,8,0x8fa3ab,0xc9781c],[136,-24,30,18,9,0xb98a5e,0x2d5560],[170,-24,20,18,7,0x9aa58c,0xb5344a],[92,-66,24,20,9,0xa7603f,0x20262b],[128,-68,30,22,10,0x8795a0,0x0e8079],[166,-66,24,20,8,0xc2b08e,0xc9781c]])(c===0xa7603f||c===0xb98a5e?(brick(x,z,w,d,2,0xffffff,5,4.6),wall(x,z,w,d)):shed(x,z,w,d,h,c,t)),DROPS.push([x,z+d/2+3,'nhà xưởng khu Công nghiệp']);
 for(const[x,z]of[[84,-84],[90,-84],[108,-84]]){B('cyl',x,11,z,2.4,22,2.4,0xa8644a);for(let i=0;i<3;i++)B('cyl',x,19-i*3,z,2.5,1,2.5,0xf1ece2);wall(x,z,2.6,2.6)}for(let i=0;i<5;i++){B('cyl',132+i*8,4,-88,6,8,6,0xd5d9da,10,[.2]);B('sph',132+i*8,8,-88,6,2,6,0xc3c9cb,10,[.2]);wall(132+i*8,-88,6,6)}
 for(let i=0;i<9;i++){const x=88+(i%5)*9,z=i<5?-44:-48;crate(x,0,z,[0xb5442e,0x2f6d8a,0x3f7a52,0xc99a2e][i%4]);if(i%2===0)crate(x,2.5,z,[0x3f7a52,0xc99a2e,0xb5442e][i%3]);wall(x,z,6,2.5)}
 // NGHỈ DƯỠNG
 for(const[x,z,h]of[[92,46,34],[128,44,42],[164,46,30]]){for(let i=0;i<Math.round(h/3.6);i++){const w=24-i*.7;B('box',x,1.8+i*3.6,z,w,3.4,12,0xf3eee4,1,[2.4,3.6,x+i,.7]);B('box',x,.15+i*3.6,z+1,w+1.6,.3,14.4,0xfbf8f1);for(let j=0;j<5;j++)B('leaf',x-w/2+j*w/4,.7+i*3.6,z+7.6,1.5,.7,.8,0x5f9a48,8)}B('box',x,h+1,z,10,1.6,8,0x0e8079);wall(x,z,24.5,13.5);DROPS.push([x,z+11,'khách sạn khu Nghỉ dưỡng'])}
 for(const x of[104,140,172]){B('rb',x,-.02,72,20,.24,11,0xf1e8d6);B('cyl',x-3,.1,72,11,.12,8,0x27a3b4,9);B('cyl',x+4,.1,72,8,.13,6.5,0x27a3b4,9);wall(x,72,14,6);for(let i=0;i<5;i++)B('rb',x-8+i*4,.42,79.5,.8,.14,2,0xffffff),B('rb',x-8+i*4,.62,80.3,.8,.14,.7,0xffffff,0,[0],0,-.5);umbrella(x-6,82.5,0x0e8079);umbrella(x+6,82.5,0xd9822b)}
 for(let i=0;i<8;i++)palm(78+i*14.6,90+(i%2)*4,5.6+rnd()*2);for(let i=0;i<24;i++)palm(-184+i*16,121+(i%3)*2.5,5.4+rnd()*2.2);for(let i=0;i<26;i++){const x=-180+i*14.4;umbrella(x,128+(i%2)*2,[0xd8432b,0x0e8079,0xe0a02a][i%3])}
 trangTri();trangTet();chotTet();
 // vòng tháp xa làm nền
 for(let i=0;i<26;i++)cao(-250+i*20,-128-rnd()*40,15,26+rnd()*70,15,C[i%8],i%4,1);for(let i=0;i<9;i++)for(const s of[-1,1])cao(s*(222+rnd()*30),-100+i*24,15,18+rnd()*46,15,C[(i*3+s+1)%8],(i*3+s+1)%4,1);
 // xe đậu
 for(let i=0;i<14;i++)car(stat,-150+i*24+(i%2)*3,HZ[i%3]+4.25*(i%2?1:-1)*1,i%2?-Math.PI/2:Math.PI/2,[0xf4f1ea,0x22292e,0xb23a2c,0x5a7f9a,0x3f7a52][i%5]),wall(-150+i*24+(i%2)*3,HZ[i%3]+4.25*(i%2?1:-1),4.6,1.9)}
function build(level){DAU.length=0;for(const k in MAU)MAU[k].clear();stat.clear();base.clear();DROPS.length=0;camBlock.length=0;block=[];lampsAt.length=0;CAY.length=0;ghostStat.length=0;seed=11;
 shop('city',0xd9cfbd,0x2d5560,0xffd9a0);shop('may',0xe9dcc6,0x0e8079,0xffe2b0);shop('lua',0xd7a08c,0xb5344a,0xffd0b8);shop('xuong',0xa97a56,0xc9781c,0xffc98a);
 // cột trước Nhà Thành Phố
 // ống khói, bồn của Xưởng
 for(const s of[-3,0]){B('cyl',31+s,11,-15,1,7,1,0x8a5a44);B('cyl',31+s,14.4,-15,1.2,.3,1.2,0x5b4038)}for(let i=0;i<7;i++){const a=i%4;B('box',35.6+a*.05+(i>3?.3:0),.35+(i>3?.7:0),-6.6+(a-1.5)*.02-(a%2)*.72,.68,.68,.68,[0xe8c79a,0xd9b484][i%2],16,[0],i*.1)}wall(35.7,-6.9,1.2,1.7);
 // lô của người chơi, lớn dần
 const X=14;if(level===0){B('box',X,.06,-13.5,13,.12,8,0x8a6d4c);for(let i=0;i<9;i++)B('leaf',X-6+i*1.5,.2,-12-rnd()*5,.8,.5,.8,0x7d9446,8);for(let i=0;i<8;i++)B('box',X-6.3+i*1.8,.55,-9.4,.12,1.1,.12,0xf4efe6);for(const y of[.5,.9])B('box',X,y,-9.4,13,.1,.06,0xf4efe6);B('box',X,1.9,-9.3,.14,2.2,.14,0x7a5a3c);B('box',X,2.6,-9.15,5.6,1,.12,0xffffff,7,SG.lot0);wall(X,-13.5,13.4,8.6)}
 else{wall(X,-14.2,13.4,8.8);if(level===1){B('box',X,.06,-13.5,13,.12,8,0xbfae94);for(const s of[-3,3])for(const f of[-8.4,-11])B('cyl',X+s,1.5,f,.12,3,.12,0xf4efe6);for(let i=0;i<9;i++)B('box',X-3.1+i*.775,3.1,-9.7,.78,.07,3.4,i%2?0xfaf3e6:0xd8432b,0,[0],0,.12);B('box',X,3.75,-8.2,6.4,.9,.14,0xffffff,7,SG.lot1);for(let i=0;i<3;i++){B('box',X,.6+i*.7,-11.4,5,.07,.6,0xa9713f);for(let j=0;j<7;j++)B('rb',X-2.1+j*.7,.8+i*.7,-11.4,.36,.36,.36,[0xe3b23c,0x0e8079,0xd8432b,0x5a76b8][(i+j)%4])}}
  else{const h=level===2?4:8.3;B('box',X,h/2,-14.45,12.9,h,8.3,0x4a322a);mat('tiem',X,-10.05,0,13.4,3,0,3.9,0xd8432b,1,.63);for(const q of[-1,1])mat('lau',X+q*6.7,-14.4,q*Math.PI/2,8.7,2,0,3.9,0xffffff,0);if(level>2){mat('lau',X,-10.05,0,13.4,3,3.9,4.3,0xffffff,0);for(const q of[-1,1])mat('lau',X+q*6.7,-14.4,q*Math.PI/2,8.7,2,3.9,4.3,0xffffff,0)}B('box',X,h+.2,-14.4,14,.45,9.5,0xd8d0c2,17);B('box',X,4.4,-9.62,10,1.15,.2,0xffffff,7,SG.lot1);if(level>2)for(let i=0;i<6;i++){B('rb',X-5+i*2,h+.7,-11,1.5,.6,.9,0xb9aa96);B('leaf',X-5+i*2,h+1.3,-11,1.4,1.1,1.1,0x5f8a3a,8)}}
  B('box',X,.54,-7.7,4.5,1.08,.76,0xffffff,16);B('box',X,.86,-7.3,4.55,.2,.07,0xd8432b,0,[.2]);B('box',X,1.12,-7.7,4.9,.08,1.02,0xe8e2d8,17);wall(X,-7.7,4.8,1);lampsAt.push([X,3,-7.6,2.2])}
 // đài nước
 const f=[-10,3.2],dn=(y,d,h,c,m,q)=>B('tron',f[0],y,f[1],d,h,d,c,m,q);dn(.22,5.3,.44,0xcfc7b8,17);dn(.47,5.6,.1,0xe2dccf,17);dn(.522,4.8,.012,0x2a7f8a,9);dn(.08,5.9,.16,0xb5ad9f,17);dn(.7,1,.4,0xcfc7b8,17);dn(1.1,.46,.9,0xd8d0c2,17);dn(1.5,1.1,.14,0xcfc7b8,17);dn(1.62,2,.12,0xd8d0c2,17);dn(1.71,2.3,.1,0xe2dccf,17);dn(1.762,2,.012,0x2a7f8a,9);dn(1.95,.3,.4,0xd8d0c2,17);wall(f[0],f[1],4.6,4.6);wall(f[0],f[1],5.3,2.6);wall(f[0],f[1],2.6,5.3);
 for(const x of[-42,-30,-18,2,14,26,40])planter(x,6.4);for(const x of[-36,-24,8,20,33])bench(x,6.6);for(const x of[-40,-26,-4,9,23,37])lamp(x,4.3);
 umbrella(-22,2.2,0x0e8079);umbrella(-26.5,1.4,0x0e8079);umbrella(-17.5,3,0xd9822b);if(!TET){umbrella(4.5,2.4,0xb5344a);umbrella(17,2,0xd8432b)}
 // trụ bảng và cờ
 for(const[x,k]of[[-43.5,'b1'],[43,'b2']]){B('box',x,3.6,.5,.3,7.2,.3,0x2c3236);B('box',x+(x<0?2:-2),5.6,.5,6.6,1.25,.2,0xffffff,7,SG[k],0)}
 const C=[0xa9b2b4,0x93a6ae,0xc2c4bd,0x8494a0,0xb59a86,0xcfd2cc,0x75868f,0x9da4a3];land(C);
 // màn hình ánh sáng treo giữa phố
 for(const[x,y,z,s,k,r]of[[-28,8.6,-9.2,4.4,0,.1],[6,8.4,-9.4,4,1,-.12],[22.6,8.8,-9.3,4.4,3,.1],[-10,10.2,-9.6,4.6,2,0],[-36,3.4,3.4,1.9,3,.5],[11,3.2,3.6,1.9,2,-.4],[29,3.3,2.6,2,0,-.3],[-14,3.5,6.4,2,2,2.7],[-5.6,4.6,7,2.6,3,3.4],[0,6.2,8.4,3.4,1,3.1],[18,5.2,7.8,2.8,0,2.9],[-31,5.4,8,3,2,3.3],[36,5.6,7.8,2.8,1,2.8],[-40,4.6,-3,2.2,0,.9],[41,4.4,-3,2.2,3,-.9],[-47,8,-2,4.6,'w0',1.57],[47,8,-2,4.6,'w1',-1.57],[-10,12,36,5,'w0',3.14],[24,11,36,4.2,'w1',3.14],[14,11.5,-10,3.6,'w1',0]])if(!TET||!(y<7.5&&z>-1&&x>-2))ghostStat.push([x,y,z,s,k,r]);
 for(const[k,x,y,z,ry]of[[2,-25.4,10,-9.7,0],[3,6.6,10.6,-9.7,0],[6,24,5.4,-9.7,0],[1,-41.6,5.6,-9.6,0],[3,47.8,6,-7,-1.57],[0,-47.8,6,-7,1.57],[2,47.8,6,4,-1.57],[6,-47.8,6,5,1.57]])neon(k,x,y,z,ry);
 cur=room;room.clear();office();cur=stat;stat.up();base.up();room.up();for(const k in MAU)MAU[k].up()}
/* ---- dáng đi đứng ----  kind: nguoi | robot | sang */
function person(p,time){const b=p.kind==='sang'?ghost:dyn,h=p.kind==='sang',r=p.kind==='robot',w=p.walk||0,ph=p.ph||0,s=Math.sin(ph)*w,H=p.h||1;
 const sit=p.sit?1:0,mk=p.dark;const R=T(p.x,sit*-.42+Math.abs(Math.cos(ph))*.035*w+(h?.06+Math.sin(time*1.6+p.x)*.03:0),p.z,p.yaw,0,0,H,H,H),holo=hex(p.top);if(h)ghost.add('cyl',T(p.x,.03,p.z,0,0,0,1.7,.015,1.7),holo,2,[0,1]);
 const a=(k,M,col,g=0)=>b.add(k,mul(R,M),h?holo:col,h?2:r&&g>=0?11:0,[r?.16:Math.max(0,g),mk?1.5:.42]);
 const rc=mk?0x16343d:0xe9eeee,top=r?rc:p.top,bot=r?rc:p.bot,skin=r?rc:p.skin,shoe=r?0x2a3034:p.shoe||0xf3efe8,dk=0x2a3034;
 for(const d of[-1,1]){const sw=sit?1.5:s*d*.62,kn=sit?1.5:Math.max(0,-Math.cos(ph)*d)*w*.75+.03;
  const L=mul(T(d*.095,.9,0,0,-sw),T(0,0,0));a('limb',mul(L,T(0,-.2,0,0,0,0,.185,.52,.2)),bot);if(r)a('sph',mul(L,T(0,-.43,0,0,0,0,.13,.13,.13)),dk);
  const K=mul(L,T(0,-.42,0,0,kn));a('limb',mul(K,T(0,-.19,-.005,0,0,0,p.shorts?.115:.15,.5,p.shorts?.125:.16)),p.shorts&&!r?skin:bot);a('shoe',mul(K,T(0,-.42,.05,0,0,0,.115,.115,.3)),shoe);if(!r&&!h)dyn.add('rb',mul(R,mul(K,T(0,-.468,.05,0,0,0,.108,.03,.275))),0xf2efe9);
  const wv=p.wave&&d>0,ar=wv?-2.5+Math.sin(time*7)*.12:p.type||p.tab?-.7:s*d*.6-.04,A=mul(T(d*.235,1.4,0,0,ar,d*(wv?.35:.09)),T(0,0,0));a('limb',mul(A,T(0,-.12,0,0,0,0,.138,.37,.15)),top);
  const F=mul(A,T(0,-.28,0,0,wv?-.4:p.type||p.tab?-.85:-.22-.25*w));a('limb',mul(F,T(0,-.11,0,0,0,0,p.sleeve?.085:.108,.33,p.sleeve?.09:.115)),p.sleeve&&!r?skin:top);a('limb',mul(F,T(0,-.3,.01,0,0,0,.07,.15,.085)),r?dk:skin);a('limb',mul(F,T(d*-.03,-.275,.035,0,-.4,0,.03,.09,.03)),r?dk:skin)}
 a('torso',T(0,1.2,0,0,0,0,.44,.6,.26),top);a('limb',T(0,.875,0,0,0,0,.325,.2,.21),bot);if(!r&&!h){if(p.inner){a('torso',T(0,1.2,.022,0,0,0,.17,.575,.235),p.inner);for(const d of[-1,1])a('rb',T(d*.075,1.345,.118,d*.25,-.12,d*.3,.05,.2,.02),hex(top).map(v=>v*.8))}a('cyl',T(0,1.455,-.005,0,.12,0,.15,.05,.145),hex(p.inner||top).map(v=>v*.88))}
 if(p.tab)ghost.add('box',mul(R,T(0,1.33,.5,0,-.35,0,.56,.42,.012)),[0,0,0],7,SG['h'+(p.tab-1)]);
 if(h&&p.style===1){a('sph',mul(T(0,1.645,.01,p.turn||0),T(0,.03,-.03,0,0,0,.29,.3,.29)),0);a('rb',mul(T(0,1.645,.01,p.turn||0),T(0,-.08,-.07,0,0,0,.29,.3,.17)),0)}
 if(p.bag&&!r)a('rb',T(0,1.2,-.19,0,0,0,.3,.38,.17),p.bag);
 a('cyl',T(0,1.49,0,0,.1,0,.105,.15,.11),r?dk:skin);const Y=T(0,1.645,.01,p.turn||0,(p.nod||0));
 a('head',mul(Y,T(0,0,0,0,0,0,.215,.3,.245)),skin);if(!r&&!h){for(const d of[-1,1])a('sph',mul(Y,T(d*.107,-.005,-.005,0,0,0,.028,.065,.045)),skin);a('limb',mul(Y,T(0,-.005,.121,0,-.32,0,.03,.075,.035)),skin)}
 if(r){dyn.add('rb',mul(R,mul(Y,T(0,.02,.075,0,0,0,.185,.12,.12))),mk?0x0c2228:0x10181c,10,[.5]);for(const d of[-1,1])dyn.add('sph',mul(R,mul(Y,T(d*.042,.02,.136,0,0,0,.03,.03,.015))),0x7ffcf0,3,[2.2,0]);dyn.add('rb',mul(R,T(0,1.29,.115,0,0,0,.12,.05,.02)),p.top,3,[2,0]);a('cyl',mul(Y,T(0,0,0,0,0,Math.PI/2,.12,.26,.12)),dk)}
 else if(!h){for(const d of[-1,1]){dyn.add('sph',mul(R,mul(Y,T(d*.044,.012,.105,0,0,0,.034,.021,.02))),0xf3eee8);dyn.add('sph',mul(R,mul(Y,T(d*.044,.011,.1145,0,0,0,.02,.021,.013))),0x2a1c14,0,[.8]);dyn.add('rb',mul(R,mul(Y,T(d*.046,.044,.112,0,0,d*-.1,.05,.012,.02))),p.hair)}a('sph',mul(Y,T(0,-.032,.128,0,0,0,.036,.026,.034)),skin);dyn.add('rb',mul(R,mul(Y,T(0,-.077,.113,0,0,0,.058,.017,.022))),0xa8564c);
  const q=p.style||0;a('sph',mul(Y,T(0,.045,-.022,0,-.12,0,.262,.275,.262)),p.hair);if(q===0)a('rb',mul(Y,T(.02,.12,.075,0,.35,0,.2,.07,.1)),p.hair);if(q===1){a('rb',mul(Y,T(0,-.12,-.085,0,0,0,.26,.42,.13)),p.hair);a('rb',mul(Y,T(-.03,.115,.085,0,.4,0,.17,.05,.07)),p.hair)}if(q===2)for(let i=0;i<9;i++)a('leaf',mul(Y,T(Math.cos(i*.7)*.105,.09+(i%3)*.05,Math.sin(i*.7)*.1-.03,0,0,0,.15,.15,.15)),p.hair);if(q===3){a('sph',mul(Y,T(0,.17,-.09,0,0,0,.13,.13,.13)),p.hair)}if(q===4){a('sph',mul(Y,T(0,.075,-.01,0,-.1,0,.28,.24,.285)),p.cap);a('rb',mul(Y,T(0,.07,.15,0,.12,0,.19,.03,.17)),p.cap)}}
}
