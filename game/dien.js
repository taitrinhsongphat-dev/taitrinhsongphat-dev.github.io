// Diễn xuất: nét mặt, nói theo từng tiếng, ánh mắt, đầu, thân, tóc. 16 cơ mặt:
// 0 nhắm 1-2 cười trái/phải 3 mày trong lên 4 mày ngoài lên 5 mày nhíu 6 mở to mắt 7 nheo 8 a 9 o 10 i 11 mím 12 răng 13 mếu 14 u 15 hàm
const CX={thuong:{1:.12,2:.17},vui:{1:.72,2:.8,7:.42,4:.18},ngacnhien:{3:.75,4:.9,6:.95,15:.3},buon:{3:1,13:.75,5:.2,7:.1},lo:{3:.95,5:.5,13:.3,6:.25},gian:{5:1.1,7:.45,13:.35,12:.15},nghi:{5:.35,3:.25,11:.35,13:.12},nghe:{3:.3,4:.22,1:.26,2:.34,6:.12}};
const TEN_CX={'vui':'vui','ngạc nhiên':'ngacnhien','buồn':'buon','lo':'lo','giận':'gian','nghĩ':'nghi'};
const MIENG={a:[8,.85],'ă':[8,.7],'â':[8,.5],e:[10,.75],'ê':[10,.85],i:[10,1],y:[10,1],o:[9,.85],'ô':[9,1],'ơ':[8,.45],u:[14,1],'ư':[12,.6]};
const boDau=c=>c.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize('NFC');
function noiCau(p,cau,cx){const k=[],nh=[];let t=.12,dem=1+Math.random()*2|0;for(const w of String(cau).toLowerCase().split(/\s+/).slice(0,90)){const s=boDau(w).replace(/[^a-zăâđêôơư]/g,'');if(s){const d=.17+Math.min(s.length,5)*.014+Math.random()*.03;if(/^(b|m|p(?!h))/.test(s))k.push([t,11,1]);else if(/^(ph|v)/.test(s))k.push([t,11,.55]);else if(/^(s|x|t|d|đ|n|l|ch|gi|r)/.test(s))k.push([t,12,.55]);
  const v=(s.replace(/^(qu|gi(?=[aăâeêoôơuư]))/,'').match(/[aăâeêioôơuưy]+/)||['a'])[0],a=v.length>1&&/^[ouưi]/.test(v)&&!/^(ua|ưa|ia|oi|ôi|ơi|ui|ưi|iu|ưu)/.test(v)?[v[0],v[1]]:v.length>1?[v[0],v[v.length-1]]:[v[0]];a.forEach((c,i)=>{const m=MIENG[c]||MIENG.a;k.push([t+d*(.28+i*.34),m[0],m[1]*(.8+Math.random()*.35)])});if(/(m|p)$/.test(s))k.push([t+d*.86,11,.95]);if(--dem<=0){nh.push(t+d*.3);dem=2+Math.random()*4|0}t+=d}
  if(/[.!?…]$/.test(w)){k.push([t,-1,0]);t+=.34}else if(/[,;:]$/.test(w)){k.push([t,-1,0]);t+=.18}}
 k.push([t,-1,0]);p.loi={k,nh,t0:tt,i:0,j:0,het:t+.1};p.noi=tt+t+.1;if(cx)p.cx=cx;p.cxT=tt+t+2.5;p.clT=0}
const lang=(p,a,b)=>Math.sin(tt*a+b+p.sg.s)+.6*Math.sin(tt*a*2.17+b*1.7+p.sg.s*2);
function coMat(p,dt){const g=p.sg=p.sg||{s:Math.random()*50,t:0,x:0,y:0,h:[0,0,0],e:[0,0]};g.m=g.m||new Float32Array(16);g.v=g.v||new Float32Array(16);g.T=g.T||new Float32Array(16);const T=g.T;T.fill(0);
 const noi=tt<(p.noi||0),mm=p===me?(sheet==='lua'?'vui':'thuong'):null;let cx=p.cx&&tt<(p.cxT||0)?p.cx:mm||(p.nghi?'nghi':p.chat?'nghe':'thuong');const C=CX[cx]||CX.thuong,k0=noi?.72:1;for(const i in C)T[i]+=C[i]*k0;
 // nét nhỏ luôn đổi, hai bên không đều nhau
 T[1]+=lang(p,.7,1)*.05;T[2]+=lang(p,.61,2)*.06;T[3]+=Math.max(0,lang(p,.43,3))*.12;T[4]+=Math.max(0,lang(p,.37,4))*.10;T[7]+=Math.max(0,lang(p,.53,5))*.10;
 if(tt>(g.vt||0)){g.vt=tt+1.4+Math.random()*3.2;g.vi=[3,4,5,7,11,1,2][Math.random()*7|0];g.va=.25+Math.random()*.4;g.vb=tt+.35+Math.random()*.7}if(tt<(g.vb||0)&&!(noi&&g.vi===11))T[g.vi]+=g.va;
 if(noi&&p.loi){const L=p.loi,t=tt-L.t0;while(L.i<L.k.length-1&&L.k[L.i+1][0]<=t)L.i++;const a=L.k[L.i],b=L.k[L.i+1];if(t>=a[0]-.05){if(a[1]>=0)T[a[1]]+=a[2]*.95;if(b&&b[1]>=0&&b[1]!==a[1]){const u=Math.max(0,1-(b[0]-t)/.09);T[b[1]]+=b[2]*.6*u}if(a[1]>=8&&a[1]<=10)T[15]+=.12}
  while(L.j<L.nh.length&&L.nh[L.j]<=t){L.j++;g.nh=tt;g.nk=Math.random();g.pv=(g.pv||0)+(Math.random()<.75?1.5:-1.1);g.yw=(Math.random()*2-1)*.17;g.rl=(Math.random()*2-1)*.12}}
 else if(noi)T[8]+=Math.max(0,Math.sin(tt*13))*.5;
 const e=tt-(g.nh||-9);if(e<.5){const u=Math.sin(Math.PI*e/.5);if(g.nk<.6){T[3]+=.45*u;T[4]+=.55*u}else T[5]+=.45*u;T[6]+=.3*u}
 // chớp mắt: hay chớp khi đổi hướng nhìn và hết câu
 p.ck=p.ck||tt+1;const c=tt-p.ck;let bl=c<0?0:c<.06?c/.06:c<.09?1:c<.24?1-(c-.09)/.15:0;if(c>.25)p.ck=tt+(Math.random()<.16?.1:1.2+Math.random()*3.2);if(g.e[1]>.15)bl=Math.max(bl,g.e[1]*.35);else T[6]+=Math.max(0,-g.e[1])*.3;
 for(let i=1;i<16;i++){const s=i>=8&&i!==13?24:i===6?14:8;g.m[i]+=(T[i]-g.m[i])*Math.min(1,dt*s)}g.m[0]=bl*(1-.0);g.m[6]*=1-bl;p.bm=g.m;p.n=(p.n||0)+((noi?1:0)-(p.n||0))*Math.min(1,dt*6)}
// đầu, mắt, thân, tóc
function song(p,dt,v){const g=p.sg=p.sg||{s:Math.random()*50,t:0,x:0,y:0,h:[0,0,0],e:[0,0]};g.b=g.b||[0,0,0];g.w=g.w||[0,0,0,0];let tx=eyeV.x,tz=eyeV.z,nhin=p===me?!!sheet:p.chat;
 if(p===me&&talk&&by[talk]){tx=by[talk].x;tz=by[talk].z}else if(p!==me&&!p.chat&&v<.2){const d=Math.hypot(me.x-p.x,me.z-p.z);if(d<4.5){nhin=true;tx=me.x;tz=me.z}}
 let r=Math.atan2(tx-p.x,tz-p.z)-p.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));if(Math.abs(r)>1.35)nhin=false;const n=p.n||0,nghi=p.nghi&&!n;
 if(tt>g.t){const l=Math.random();g.t=tt+(nhin?.5+Math.random()*1.8:1+Math.random()*2.6);const k=nghi?.9:nhin?(l<.6?0:.45):.8;g.x=(Math.random()*2-1)*k;g.y=nghi?-.5-Math.random()*.4:(Math.random()*2-1)*k*.5;if(!n){g.yw=(Math.random()*2-1)*(nhin?.13:.3);g.rl=(Math.random()*2-1)*.11}if(k&&Math.random()<.45)p.ck=Math.min(p.ck||9e9,tt+.02)}
 g.pv=g.pv||0;g.pp=g.pp||0;g.pv+=(-g.pp*90-g.pv*11)*dt;g.pp+=g.pv*dt;
 const yw=(nhin?Math.max(-.6,Math.min(.6,r))*.7:0)+(g.yw||0)+lang(p,.5,0)*.03,pt=g.pp+lang(p,.41,1)*.022+(nghi?-.09:0)+(p.cx==='buon'&&tt<p.cxT?.10:0)-(p.bm&&p.bm[1]>.5?.035:0)+.03*n*Math.sin(tt*3.3+g.s),rl=(g.rl||0)+lang(p,.33,2)*.022;
 const a=Math.min(1,dt*4.2),b=Math.min(1,dt*24),o0=g.h[0],o2=g.h[2],ob=g.b[0];g.h[0]+=(yw-g.h[0])*a;g.h[1]+=(pt-g.h[1])*Math.min(1,dt*9);g.h[2]+=(rl-g.h[2])*a;
 const ex=Math.max(-1,Math.min(1,(nhin?(r-g.h[0])*1.4:0)+g.x));g.e[0]+=(ex-g.e[0])*b;g.e[1]+=(g.y-g.e[1])*b;
 const th=[(v<.2?.035*n+.018*Math.sin(tt*1.55+g.s)+(p.chat?.03:0)+g.pp*.35:0),v<.2?g.h[0]*.28+lang(p,.29,4)*.035:0,v<.2?lang(p,.23,5)*.028+g.h[2]*.25:0];for(let i=0;i<3;i++)g.b[i]+=(th[i]-g.b[i])*Math.min(1,dt*3);
 // tóc: lò xo, gió nhẹ
 if(dt>0){const ax=-(g.h[0]-o0)/dt*.16-(g.h[2]-o2)/dt*.25,az=-(g.b[0]-ob)/dt*.4-Math.min(v,3)*.05,W=g.w,q=Math.min(dt,.04);W[2]+=((ax+Math.sin(tt*.9+g.s)*.06+Math.sin(tt*2.3)*.03-W[0])*60-W[2]*6)*q;W[3]+=((az+Math.sin(tt*.7+g.s)*.045-W[1])*60-W[3]*6)*q;W[0]+=W[2]*q;W[1]+=W[3]*q}
 p.hd=g.h;p.gz=g.e;p.th=g.b;p.gio=g.w}
// chọn động tác thân
const chon=a=>a[Math.random()*a.length|0];
function dongTac(p,v){if(p.sit)return'ngoi';if(v>2.1)return'chay';if(v>.18)return'di';if(p.wave)return'vay';if(p.cu&&tt<p.cuT)return p.cu;const noi=tt<(p.noi||0)&&(p.chat||p===me);
 if(noi){if(!(tt<p.clT&&p.clK==='n')){const cx=tt<(p.cxT||0)?p.cx:'';p.cl=chon((cx==='vui'||cx==='ngacnhien'?['noi3','noi4','noi']:cx==='buon'||cx==='lo'?['buon','noi2']:cx==='gian'?['noi4','noi2']:['noi','noi2','noi3']).filter(c=>c!==p.cl));p.clT=tt+3+Math.random()*2.5;p.clK='n'}return p.cl}
 if(p.nghi)return'nghi';if(p.type)return'noi2';
 if(!(tt<p.clT&&p.clK==='d')){const l=Math.random();p.clK='d';if(p.chat){p.cl=l<.3?'gat':l<.7?'nghe':chon(['dung2','dung3']);p.clT=tt+(p.cl==='gat'?2.1:3.5+Math.random()*3)}else{p.cl=l<.13?'toc':l<.32?'nhin':chon(['dung','dung2','dung3']);p.clT=tt+(p.cl==='toc'?4.7:p.cl==='nhin'?3.8:6+Math.random()*7)}}return p.cl}
