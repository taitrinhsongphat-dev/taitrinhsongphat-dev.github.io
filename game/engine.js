// Bộ vẽ 3D nhỏ, viết riêng cho game (WebGL2), không tải thư viện ngoài.
const $=id=>document.getElementById(id), cv=$('cv');
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
if(!gl){$('hint').textContent='Máy này không mở được hình 3D (cần WebGL2).';throw new Error('no webgl2')}
/* ---- ma trận ---- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
// dịch chuyển, xoay Y rồi X rồi Z, co giãn
function T(x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){
 const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);
 return new Float32Array([(a*e+b*d*f)*sx,c*f*sx,(-b*e+a*d*f)*sx,0,(-a*f+b*d*e)*sy,c*e*sy,(b*f+a*d*e)*sy,0,b*c*sz,-d*sz,a*c*sz,0,x,y,z,1])}
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function look(e,t){const z=norm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=norm(cross([0,1,0],z)),y=cross(z,x);
 return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
const hex=h=>[16,8,0].map(s=>Math.pow((h>>s&255)/255,2.2));
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
/* ---- khối cơ bản ---- */
function grid(nu,nv,f){const v=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)v.push(...f(i/nu,j/nv));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}return{v,ix}}
const join=l=>{const v=[],ix=[];for(const g of l){const o=v.length/6;v.push(...g.v);ix.push(...g.ix.map(i=>i+o))}return{v,ix}};
const faces=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];
const boxG=(n,r)=>join(faces.map(([N,U,V])=>grid(n,n,(a,b)=>{const p=[0,1,2].map(i=>N[i]*.5+U[i]*(a-.5)+V[i]*(.5-b));
 if(!r)return[...p,...N];const q=p.map(c=>Math.max(-.5+r,Math.min(.5-r,c))),m=norm(p.map((c,i)=>c-q[i]));return[...q.map((c,i)=>c+m[i]*r),...m]})));
const sphG=(a,b,k=0)=>grid(a,b,(u,v)=>{const t=v*Math.PI,p=-u*6.28318,n=[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];
 const s=.5*(1+k*(Math.sin(n[0]*9+n[1]*5)*Math.sin(n[1]*8+n[2]*7)+.6*Math.sin(n[2]*15+n[0]*11)));return[...n.map(c=>c*s),...n]});
const cylG=n=>join([grid(n,1,(u,v)=>{const p=-u*6.28318,c=Math.cos(p),s=Math.sin(p);return[c*.5,.5-v,s*.5,c,0,s]}),
 grid(n,1,(u,v)=>{const p=-u*6.28318;return[Math.cos(p)*.5*v,.5,Math.sin(p)*.5*v,0,1,0]}),grid(n,1,(u,v)=>{const p=u*6.28318;return[Math.cos(p)*.5*v,-.5,Math.sin(p)*.5*v,0,-1,0]})]);
// khối nặn theo mặt cắt: [cao, rộng, dày, lệch trước]
function loft(P,nu=16,sq=2){const at=(u,v)=>{const f=v*(P.length-1),i=Math.min(P.length-2,f|0),t=f-i,g=k=>{const a=P[Math.max(0,i-1)][k],b=P[i][k],c=P[i+1][k],d=P[Math.min(P.length-1,i+2)][k];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)},p=-u*6.28318,e=x=>Math.sign(x)*Math.abs(x)**(2/sq);return[e(Math.cos(p))*Math.max(0,g(1)),g(0),e(Math.sin(p))*Math.max(0,g(2))+g(3)]};
 return grid(nu,(P.length-1)*2,(u,v)=>{const p=at(u,v),h=.004,V=Math.min(.985,Math.max(.015,v)),A=at(u+h,V),B=at(u-h,V),C=at(u,Math.min(1,V+.015)),D=at(u,Math.max(0,V-.015));const n=norm(cross(C.map((c,i)=>c-D[i]),A.map((c,i)=>c-B[i])));return[...p,...n]})}
const TORSO=loft([[.5,.0,.0,0],[.485,.17,.24,-.02],[.45,.27,.34,-.02],[.385,.43,.42,-.02],[.27,.49,.47,.0],[.08,.45,.49,.03],[-.14,.385,.44,.02],[-.34,.40,.45,.0],[-.47,.425,.47,0],[-.5,.40,.44,0]],18,2.4);
const LIMB=loft([[.5,.0,.0,0],[.47,.30,.30,0],[.38,.47,.47,0],[.2,.5,.5,0],[-.1,.45,.45,0],[-.34,.37,.37,0],[-.46,.31,.31,0],[-.5,0,0,0]],12);
const HEAD=loft([[.5,0,0,-.03],[.46,.24,.25,-.03],[.34,.42,.42,-.02],[.14,.48,.485,-.01],[-.06,.465,.47,.0],[-.22,.42,.43,.015],[-.36,.32,.36,.05],[-.46,.17,.22,.10],[-.5,0,0,.12]],18);
const SHOE=(()=>{const g=loft([[.5,0,0,0],[.46,.36,.34,0],[.2,.46,.42,0],[-.12,.42,.36,0],[-.42,.44,.42,0],[-.5,0,0,0]],12,2.8);return g})();
// thân xe: mặt cắt chạy dọc từ mũi (-) tới đuôi (+), nằm ngang sau khi xoay
const HULL=loft([[-.5,.0,.0,-.12],[-.492,.40,.17,-.12],[-.46,.455,.27,-.09],[-.38,.485,.36,-.05],[-.2,.5,.43,.0],[.05,.5,.46,.02],[.3,.495,.46,.03],[.43,.475,.42,.03],[.49,.42,.27,.02],[.5,.0,.0,.02]].reverse().map(p=>[p[0],p[1],p[2],p[3]]),20,3.6);
const CAB=loft([[.5,0,0,-.4],[.49,.40,.06,-.42],[.36,.44,.30,-.18],[.2,.44,.46,-.03],[-.05,.445,.5,.0],[-.25,.44,.44,-.05],[-.42,.45,.2,-.29],[-.49,.45,.05,-.43],[-.5,0,0,-.42]],18,3.2);
const GABLE=(()=>{const F=[[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,0],[-.5,.5,0]],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,0],[.5,.5,0]],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,0],[.5,.5,0]],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,0],[-.5,.5,0]],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]],v=[],ix=[];
 for(const f of F){const n=norm(cross(f[1].map((c,i)=>c-f[0][i]),f[2].map((c,i)=>c-f[0][i]))),o=v.length/6;f.forEach(p=>v.push(...p,...n));ix.push(o,o+1,o+2,o,o+2,o+3)}return{v,ix}})();
function hipG(){const v=[],ix=[],f=(...p)=>{const u=p[1].map((c,i)=>c-p[0][i]),w=p[2].map((c,i)=>c-p[0][i]),n=norm(cross(u,w)),b=v.length/6;p.forEach(q=>v.push(...q,...n));ix.push(b,b+1,b+2);if(p[3])ix.push(b,b+2,b+3)},a=[-.5,-.5,.5],b=[.5,-.5,.5],c=[.5,-.5,-.5],d=[-.5,-.5,-.5],r=[-.2,.5,0],s=[.2,.5,0];f(a,b,s,r);f(c,d,r,s);f(b,c,s);f(d,a,r);f(d,c,b,a);return{v,ix}}
const GEO={hull:HULL,cab:CAB,gable:GABLE,torso:TORSO,limb:LIMB,head:HEAD,shoe:SHOE,box:boxG(1,0),rb:boxG(4,.22),sph:sphG(18,12),leaf:sphG(12,8,.13),cyl:cylG(16),tron:cylG(56),hip:hipG()};
/* ---- chương trình đổ bóng ---- */
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in mat4 M;layout(location=6)in vec4 c;layout(location=7)in vec4 q;
uniform mat4 VP,SP;out vec3 W,N,O,ON;out vec4 S;flat out vec4 C,Q;out vec2 UV;
void main(){vec4 w=M*vec4(p,1);W=w.xyz;vec3 l=vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz));
N=mat3(M)*(n/l);O=p*sqrt(l);ON=n;S=SP*w;C=c;Q=q;UV=vec2(p.x+.5,.5-p.y);gl_Position=VP*w;}`;
const SKY=`uniform vec3 uZ,uH,uS,uL;uniform float uN,uT;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uH,uZ,1.-pow(1.-y,3.2));float s=max(dot(d,uL),0.);return c+uS*(pow(s,6.)*.12+pow(s,60.)*.35)*(1.-uN);}
vec3 tone(vec3 c){c*=.9;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=max(mix(vec3(dot(c,vec3(.25,.6,.15))),c,1.16),0.);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;in vec3 W,N,O,ON;in vec4 S;flat in vec4 C,Q;in vec2 UV;out vec4 o;
uniform vec3 E;uniform sampler2DShadow SM;uniform sampler2D AT,TX,NX;uniform vec3 uD;uniform sampler2DArray TM;uniform vec4 L[8];uniform vec3 LC[8];${SKY}
float shadow(vec3 n){vec3 s=S.xyz/S.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;float b=.0007+.0016*(1.-max(dot(n,uL),0.)),r=0.;
vec2 k=vec2(.9,.35)/2048.;r+=texture(SM,vec3(s.xy+k,s.z-b))+texture(SM,vec3(s.xy-k,s.z-b))+texture(SM,vec3(s.xy+vec2(-k.y,k.x),s.z-b))+texture(SM,vec3(s.xy+vec2(k.y,-k.x),s.z-b));return r*.25;}
vec3 env(vec3 R){vec3 g=(uH*.22+uS*.16)*vec3(.95,.9,.82);if(R.y<0.)return mix(uH*.55,g,smoothstep(0.,.12,-R.y));float a=atan(R.x,R.z)*5.,i=floor(a),q=h2(vec2(i,3.)),k=.08+.26*q;vec3 b=mix(uH*.42,uH*.75,h2(vec2(i,9.)))*vec3(.95,.93,.9)+vec3(1.,.7,.4)*uN*.16*step(.5,h2(floor(vec2(a*4.,R.y*34.))));return mix(b,sky(R),smoothstep(k,k+.02,R.y));}
vec3 mt(float l,vec2 u){return pow(texture(TM,vec3(u,l)).rgb,vec3(2.2));}
vec3 tri(float l,vec3 p){return abs(ON.y)>.6?mt(l,p.xz):abs(ON.x)>.6?mt(l,p.zy):mt(l,p.xy);}
uniform vec3 uG;
void main(){float matA=0.,moiA=0.,daA=1.,thA=0.;vec3 n=normalize(N),v=normalize(E-W),a=C.rgb,em=vec3(0);float k=C.a,sp=.12,gl=16.,rf=0.,al=1.;int m=int(k+.5);
if(m==2){float f=pow(1.-abs(dot(n,v)),1.7);float sc=.72+.28*sin(W.y*95.-uT*5.);vec3 gp=fract(O*42.)-.5;float g=smoothstep(.42,.12,length(gp.xy))*.55+smoothstep(.40,.5,max(abs(gp.x),abs(gp.y)))*.30;
if(Q.y>.5){float rr=length(O.xz)/.31;float q=pow(clamp(1.-rr,0.,1.),1.6);o=vec4(tone(a*1.6),q*.75);return;}
vec3 c=mix(a,vec3(.75,1.,1.),f*.45)*(.22+f*2.6+g)*sc;o=vec4(tone(c*1.3),clamp(.30+f*.9+g*.25,0.,.97));return;}
if(m==38){float f=max(dot(n,v),0.);o=vec4(tone(a*(uH*.55+uS*.18)+a*.03),Q.x*f*f);return;}
if(m==32){int k=int(UV.x+.5);sp=1.;gl=160.;
 if(k==0){rf=.075;a=C.rgb;}else if(k==1){a=vec3(.022);rf=.12;}else if(k==3){a=vec3(.006,.009,.011);rf=.16;gl=300.;}else if(k==6){a=vec3(.5);rf=.2;em=vec3(1.,.95,.85)*(.35+uN*3.);}else if(k==7){a=vec3(.25,.004,.003);rf=.1;em=vec3(1.,.03,.015)*(.25+uN*2.+Q.x*3.);}else if(k==8){a=vec3(.5,.16,.01);rf=.1;em=a*.25;}else if(k==9){a=vec3(.5);rf=.65;}else if(k==10){a=vec3(.75);sp=.2;gl=20.;}else if(k==11){a=vec3(.012);sp=.12;gl=9.;}else if(k==12){a=vec3(.10,.105,.11);rf=.24;}else if(k==13){a=vec3(.42);rf=.4;}else if(k==14){a=C.rgb;sp=.10;gl=12.;}else if(k==15){a=C.rgb*.85;rf=.20;gl=70.;}else if(k==18){a=vec3(.008);rf=.055;gl=260.;}else if(k==20){a=vec3(.10,.035,.012);rf=.07;gl=260.;}else if(k==21){a=vec3(.012,.03,.022);rf=.09;gl=260.;}else if(k==22){a=vec3(.02,.09,.22);rf=.34;gl=260.;}else if(k==23){a=vec3(.004);rf=.05;em=vec3(.05,.42,.36)*.55;}else if(k==24){a=vec3(.8,.79,.74);rf=.05;}else if(k==16){a=C.rgb*.45;sp=.08;gl=10.;}else if(k==17){a=C.rgb*.8;rf=.05+.2*max(C.r,max(C.g,C.b));gl=90.;}else{a=vec3(.010);sp=.15;gl=14.;}}
else if(m==37){vec2 u=UV;if(Q.w>.5)u.x=(u.x+Q.w-1.)*.125;else if(Q.w<-.5)u.y=(u.y-Q.w-1.)*.25;vec4 t=texture(TX,u);if(t.a<.4)discard;a=pow(t.rgb,vec3(2.2))*C.rgb;if(!gl_FrontFacing)n=-n;sp=.05+Q.y*.7;gl=14.+Q.y*60.;em=a*(Q.x*(.10+1.9*uN))+a*uS*.05;}
else if(m==33||m==36){vec4 t=texture(TX,UV);if(t.a<.36)discard;a=pow(t.rgb,vec3(2.2))*C.rgb;if(m==36){a*=mix(1.25,.40,UV.y);n=normalize(mix(n,vec3(0,1,0),.85));}else if(!gl_FrontFacing)n=-n;sp=m==33?.16:.03;gl=24.;em=a*uS*(m==33?.16:.10)*pow(max(dot(-v,uL),0.),2.)+a*uS*.05*max(uL.y,0.);}
else if(m==34){if(Q.w<1.5){vec4 t=texture(TX,UV);if(t.a<.4)discard;a=C.rgb*pow(t.rgb,vec3(1.6));if(Q.w>.5){o=vec4(tone(a*3.5),1);return;}}if(!gl_FrontFacing)n=-n;sp=.03;em=a*uS*.12;}
else if(m==35){vec4 t=texture(TX,UV);a=pow(t.rgb,vec3(2.2))*C.rgb*1.15;a*=.93+.14*ns(O.xy*340.+O.z*210.);sp=.02;gl=8.;em=a*(uH*.05+uS*.06*pow(1.-max(dot(n,v),0.),2.5));}
else if(m==31){vec4 t=texture(TX,UV);if(t.a<.36)discard;{float de=length(E-W);if(de<2.6&&de-.9<1.7*h2(floor(gl_FragCoord.xy)))discard;}a=pow(t.rgb,vec3(2.2))*C.rgb;n=normalize(W-Q.xyz+vec3(0,.5,0));sp=.03;em=a*uS*.10*pow(max(dot(-v,uL),0.),2.);}
else if(m>=20){vec2 UV=UV;float mt_=0.;if(m==20&&Q.z>1.5&&Q.z<2.5&&UV.x>.674&&UV.y>.688&&UV.x<.967&&UV.y<.981){mt_=1.;vec2 ce=vec2(.8215,.8372);float rr=length(UV-ce);UV-=uG.xy*vec2(.034,.026)*smoothstep(.16,.05,rr);}
vec4 t=texture(TX,UV);if(Q.w>.5){if(Q.z>1.5){float fa=(t.a-.5)/max(fwidth(t.a),.02)+.5;if(fa<.06)discard;al=clamp(fa,0.,1.);}else if(t.a<.42)discard;if(!gl_FrontFacing)n=-n;}else{vec3 dp=dFdx(W),dq=dFdy(W);vec2 du=dFdx(UV),dv=dFdy(UV);vec3 a1=cross(dq,n),a2=cross(n,dp),Tn=a1*du.x+a2*dv.x,Bn=a1*du.y+a2*dv.y;float iv=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec3 q=texture(NX,UV).xyz*2.-1.;n=normalize(Tn*iv*q.x*1.1-Bn*iv*q.y*1.1+n*max(q.z,.3));}
a=pow(t.rgb,vec3(2.2));float lu=dot(a,vec3(.3,.6,.1));
if(m==30){float ye=smoothstep(.07,.2,min(t.r,t.g)-t.b);if(Q.x>.5)a=mix(a,C.rgb*lu*2.4,ye);else a*=C.rgb;float gz=step(max(t.r,max(t.g,t.b)),.30)*step(t.r,t.b*1.25);float li=step(h2(floor(vec2(W.x*.47,W.y*.9))+3.),.62)*uN;em=gz*li*vec3(1.,.62,.3)*.9;if(gz>.5){rf=.16;sp=.5;gl=60.;}else{sp=.05;gl=10.;}}
else if(m==20){float k_=0.;if(Q.z>.5){float k=(1.-t.a)*2.;if(Q.z<1.5&&Q.w<.5){float rb=t.r-t.b,hu=(t.r-t.g)/max(rb,.01);k=max(k,smoothstep(.12,.17,rb)*smoothstep(.40,.34,rb)*smoothstep(.50,.60,t.r)*smoothstep(.36,.46,hu)*smoothstep(1.02,.94,hu));}k_=k;if(Q.z<1.5)thA=clamp(k,0.,1.);if(Q.z<1.5)a*=mix(vec3(1.),uD,clamp(k,0.,1.));else if(Q.x>0.){if(Q.z>2.5)k=1.;a=mix(a,C.rgb*.72*clamp(pow(max(lu*Q.x,1e-4),.7),.10,2.4),clamp(k,0.,1.));}}
if(Q.z<1.5&&Q.x>.5&&UV.x<.5&&((UV.x>.155&&UV.x<.325&&UV.y<.87)||(UV.y>.435&&UV.y<.575)))a=C.rgb*(.30+min(lu,.09)*17.);a*=1.12;sp=UV.x>.5?.05:.015;gl=UV.x>.5?16.:8.;if(Q.w>.5)sp=.02;if(Q.z<.5&&Q.w<.5&&UV.x>.5){float rb=t.r-t.b;thA=smoothstep(.10,.20,rb)*smoothstep(.26,.42,t.r)*smoothstep(.02,.07,t.r-t.g);}if(Q.z<1.5&&Q.w<.5&&UV.x<.5&&thA<.5){vec3 wv=O*520.;float w1=ns(wv.xy+wv.z*.7),w2=ns(wv.yx*1.3+3.),gn=smoothstep(4.5,.7,length(E-W));a*=1.+(w1*.6+w2*.4-.5)*.26*gn;n=normalize(n+vec3(w1-.5,w2-.5,w1-w2)*.24*gn);em+=a*(uH*.10+uS*.05)*pow(1.-max(dot(n,v),0.),2.6);}if(Q.w<.5&&(Q.z>1.5||UV.x>.5)&&mt_<.5){float d1=ns(O.xy*70.+O.z*40.),d2=ns(O.xy*210.+O.z*90.);a*=mix(vec3(1.),vec3(.95,.88,.87)+vec3(.10,.22,.23)*d1,.42);a*=.955+.09*d2;}if(Q.z>1.5&&Q.z<2.5){matA=mt_;daA=1.-k_;moiA=(1.-mt_)*smoothstep(.16,.34,(t.r-t.g)/max(t.r,.05))*smoothstep(.35,.6,t.r)*(1.-k_);vec3 po=O*950.;float p1=ns(po.xy)-.5,p2=ns(po.yz+7.)-.5;if(mt_<.5&&k_<.3)n=normalize(n+(vec3(p1,p2,-p1)*.16)*smoothstep(3.2,.6,length(E-W)));}}
else if(m==21){a=mix(vec3(.62,.66,.67),vec3(.012,.055,.07),Q.y)*(.45+1.5*sqrt(lu));vec2 u=(abs(ON.x)>.6?O.zy:O.xy)*13.;vec2 id=floor(u),fu=fract(u)-.5;float q=h2(id),ln=q<.36?abs(fu.x):q<.62?abs(fu.y):9.,nd=smoothstep(.2,.13,length(fu))*step(.86,q);float gg=max(smoothstep(.07,.03,ln),nd)*smoothstep(1.52,1.44,O.y);em=vec3(.2,.95,1.)*gg*mix(.35,1.3,Q.y)*(.8+.35*sin(uT*2.+q*20.));sp=1.;gl=60.;rf=.16;if(UV.x>.60&&UV.x<.66&&UV.y>.86&&UV.y<1.)em+=vec3(.3,1.2,1.2);}
else{float f=pow(1.-abs(dot(n,v)),1.6),sc=.8+.2*sin(W.y*110.-uT*5.);vec3 c=mix(C.rgb,vec3(.75,1.,1.),f*.4)*(.10+1.5*sqrt(lu)+f*1.7)*sc;o=vec4(tone(c*1.25),clamp(.5+f*.6+sqrt(lu)*.35,0.,.95));return;}}
if(m==14){o=vec4(tone(a*1.5),(.5-O.y/12.)*.22*step(abs(ON.y),.5));return;}
if(m==1&&abs(ON.y)<.5){vec2 bay=Q.xy,u=vec2(abs(ON.x)>.5?O.z:O.x,W.y)/bay;bool cw=Q.w>=1.,pn=Q.z<0.;if(pn)u=vec2(u.x+(Q.z<-500.?.5:0.),O.y/bay.y+.5);float lq=cw?Q.w-1.:Q.w;vec2 id=floor(u),f=fract(u),w=fwidth(u);float r=h2(id+Q.z);
float A=pn?.05:cw?.025:.11,B=pn?.03:cw?.03:.17,T=pn?.03:cw?.03:.12;if(pn)r=h2(vec2(Q.z,W.x*.0+floor(Q.z*.37)));vec2 e=max(w,.01);vec2 q=smoothstep(vec2(A,B)-e,vec2(A,B)+e,f)*(1.-smoothstep(1.-vec2(A,T)-e,1.-vec2(A,T)+e,f));float g=q.x*q.y;
float md=bay.x>1.9?smoothstep(.028/bay.x,.028/bay.x+e.x,abs(f.x-.5)):1.;g*=md;float xa=clamp(max(w.x,w.y)*1.5-.3,0.,1.);g=mix(g,cw?.86:.6,xa);
float sp1=cw?1.-smoothstep(.24-e.y,.24+e.y,f.y):0.;
vec3 tw=normalize(cross(vec3(0,1,0),n));float su=sign(dFdx(u.x)*dot(dFdx(W),tw)+dFdy(u.x)*dot(dFdy(W),tw));vec3 rd=vec3(dot(-v,tw)*su,-v.y,max(dot(v,n),.02));
if(abs(rd.x)<1e-3)rd.x=1e-3;if(abs(rd.y)<1e-3)rd.y=1e-3;vec3 p=vec3(f*bay,0.),bx=vec3(bay,3.6),tt=vec3(((rd.x>0.?bx.x:0.)-p.x)/rd.x,((rd.y>0.?bx.y:0.)-p.y)/rd.y,bx.z/rd.z);float th=min(tt.x,min(tt.y,tt.z));vec3 h=p+rd*th;
vec3 wc=mix(vec3(.62,.54,.44),mix(vec3(.40,.50,.52),vec3(.66,.62,.58),fract(r*17.)),step(.5,fract(r*5.)));vec3 rm=wc*.8;
if(th==tt.y)rm=rd.y>0.?vec3(.7)+2.2*step(abs(h.x-bay.x*.5),.35)*step(abs(h.z-1.8),.6)*step(.3,lq):vec3(.22,.13,.07);else if(th==tt.z){float hx=h.x/bay.x;rm=mix(rm,vec3(.12,.09,.07),step(h.y,.9+.5*fract(r*23.))*step(abs(hx-.3-.4*fract(r*9.)),.24));rm=mix(rm,mix(vec3(.5,.16,.10),vec3(.10,.30,.36),step(.5,fract(r*41.))),step(abs(hx-.62),.13)*step(abs(h.y-1.9),.3));}
float lit=step(fract(r*13.7),lq*(.10+.55*uN));vec3 warm=mix(vec3(1.,.62,.30),vec3(1.,.86,.66),fract(r*31.));vec3 inn=rm*mix((uH*.20+uS*.07)*exp(-h.z*.55),warm*(.5+.6*fract(r*47.)),lit*(.35+.65*uN));
float cu=step(fract(r*91.),cw?.16:.34),cl=cw?.55+.35*fract(r*7.):0.;float man=cu*(cw?step(cl,f.y):step(.30-.12*fract(r*3.),abs(f.x-.5)));inn=mix(inn,vec3(.80,.76,.68)*(.72+.28*sin(cw?f.y*160.:f.x*70.))*((uH*.16+uS*.10)+warm*lit*uN*.7),man);
inn=mix(inn,mix(vec3(.05,.07,.085),warm*.42,lit*uN),xa);inn*=smoothstep(0.,.05,1.-T-f.y)*.45+.55;inn=mix(inn,vec3(.015,.025,.03)+uH*.02,sp1);
vec3 R=reflect(-v,normalize(n+vec3(r-.5,0.,fract(r*7.)-.5)*.022));float fr=(cw?.17:.07)+.83*pow(1.-max(dot(n,v),0.),4.6);vec3 rc=env(vec3(R.x,abs(R.y),R.z))*(cw?mix(C.rgb*1.5+.25,vec3(1.),.35):vec3(.95));
em=g*mix(inn,rc,min(fr,.95));if(cw)a=mix(vec3(.10,.11,.12),C.rgb,.25);else a*=tri(6.,W*.17)*2.2*(1.-.10*step(f.y,B)*step(B-.05,f.y));a*=1.-g*.97;sp=.12;}
else if(m==3){float g=mix(1.,.35+.65*uN,Q.y);o=vec4(tone(a*Q.x*g),1);return;}
else if(m==15){a=tri(5.,O*vec3(.8,.5,.8))*C.rgb*1.5;sp=.03;}
else if(m==16){a=tri(4.,O.zyx*.55)*C.rgb;sp=.22;gl=26.;}
else if(m==17){a*=tri(6.,W*.22)*2.1;a*=.92+.16*ns(W.xz*.6+W.y);sp=.04;}
else if(m==18){vec3 p=O*.55;a*=(.35+1.5*(abs(ON.x)>.5?mt(7.,p.zy):mt(7.,vec2(p.x,length(p.yz)))))*.95;sp=.08;}
else if(m==19){if(abs(ON.y)<.5){vec2 u=vec2(abs(ON.x)>.5?O.z:O.x,W.y);float hw=Q.z*.5;u.x+=abs(ON.x)>.5?Q.w*.5:hw;vec2 g=u/Q.xy,dx=dFdx(g),dy=dFdy(g),id=floor(g),f=fract(g);float top=step(C.a-19.,-1.);float L=8.;vec3 t=pow(textureGrad(TM,vec3(f.x,1.-f.y,L),dx*vec2(1,-1),dy*vec2(1,-1)).rgb,vec3(2.2));
 float gz=step(max(t.r,max(t.g,t.b)),.085)*step(abs(f.x-.5),.27)*step(abs(f.y-.47),.42);float r=h2(id+Q.z);vec3 R=reflect(-v,n);a=t*C.rgb;if(gz>.5){em=sky(vec3(R.x,abs(R.y),R.z))*vec3(.4,.6,.75)*(.10+.6*pow(1.-max(dot(n,v),0.),4.));em+=step(r,.10+.45*uN)*uN*mix(vec3(1.,.55,.24),vec3(1.,.82,.6),fract(r*31.))*.8;}sp=.05;}else{a=tri(6.,W*.2)*1.2;}}
else if(m==4){vec2 u=W.xz/vec2(.9,.45);u.x+=.5*mod(floor(u.y),2.);vec2 id=floor(u),f=fract(u),w=fwidth(u)+.012;float q=h2(id);vec3 t=mt(0.,W.xz*.36);a=t*C.rgb*4.0*(.82+.36*ns(W.xz*.45));if(abs(mod(W.x+6.,24.)-12.)<1.8&&W.z<9.&&W.z>-12.)a*=vec3(1.1,.72,.6);float l=dot(t,vec3(.33));sp=.10+l*1.4;gl=22.;rf=(.03+.10*uN)*smoothstep(.03,.12,l);}
else if(m==5){a=mt(1.,W.xz*.17)*1.15*(.8+.4*ns(W.xz*.3));float z=O.z;if(Q.x<.5){if(abs(z)<.09&&fract(O.x/5.)<.55)a=mix(a,vec3(.72),.8);if(abs(abs(z)-4.9)<.07)a=mix(a,vec3(.6),.75);}else{vec2 e=abs(O.xz);if(max(e.x,e.y)>6.2&&max(e.x,e.y)<8.6&&min(e.x,e.y)<4.9&&fract(min(e.x,e.y)/1.2+.25)<.5)a=mix(a,vec3(.72),.8);}sp=.12;gl=14.;rf=.02+.05*uN;}
else if(m==12){vec3 t=mt(2.,W.xz*.33);t=mix(t,mt(2.,W.zx*.071),.35);a=t*(.62+.55*ns(W.xz*.12));a=mix(a,vec3(dot(a,vec3(.3,.6,.1)))*vec3(1.05,1.,.62),.5)*.8;sp=.02;}
else if(m==13){a=mt(3.,W.xz*.4)*1.08*(.85+.3*ns(W.xz*.3));sp=.04;if(W.z>126.&&W.z<140.){float x=W.x*.045,b=1.4*(ns(vec2(x*3.,1.))-.5)+.5*sin(W.x*.21);float s1=136.6-3.2*(.5+.5*sin(uT*.55+x))-b,mx=133.0-b;a*=mix(1.,.55,smoothstep(mx-1.6,mx+.8,W.z));if(W.z>s1){float d=W.z-s1;vec3 nuoc=mix(a*.9,vec3(.10,.40,.38),smoothstep(0.,4.,d)*.75);float bt=smoothstep(.55,.0,d)+.55*smoothstep(.62,.80,ns(W.xz*3.1+uT*.12))*smoothstep(2.8,.2,d);a=mix(nuoc,vec3(.86,.90,.90),clamp(bt,0.,1.));sp=.5;gl=60.;rf=.10*(1.-bt);}}}
else if(m==6){vec3 R=reflect(-v,n);float fr=.16+.84*pow(1.-max(dot(n,v),0.),4.);float y=clamp((O.y)/3.+.5,0.,1.);vec2 cu=vec2(O.x*3.2,(O.y+1.6)*1.25),ci=floor(cu),cf=fract(cu);float hh=h2(ci+W.zz*0.+floor(W.x/14.)),it=step(.2,hh)*step(abs(cf.x-.5),.26+.16*fract(hh*7.))*step(cf.y,.35+.42*fract(hh*13.));vec3 gc=mix(vec3(.75,.2,.12),mix(vec3(.05,.42,.4),vec3(.95,.75,.4),step(.6,fract(hh*5.))),step(.3,fract(hh*5.)));float sh=step(cf.y,.07);vec3 room=a*(.10+.34*y*y)*(1.-.6*sh);room=mix(room,gc*(.25+.35*y),it);
em=sky(vec3(R.x,abs(R.y),R.z))*vec3(.6,.8,.95)*fr*.7+room*(.75+1.5*uN)*(1.-fr);a=vec3(.02);}
else if(m==7){vec4 t=texture(AT,Q.xy+UV*Q.zw);if(ON.z<.5&&C.r>.5)t=vec4(.06,.07,.08,1);if(C.r<.5&&abs(ON.z)<.5)discard;vec3 c=pow(t.rgb,vec3(2.2));if(C.r<.5){if(t.a<.05)discard;o=vec4(tone(c*1.7),t.a*.86);return;}a=c*.75;em=c*(.22+1.1*uN);}
else if(m==8){vec3 t=tri(2.,W*.9);a*=dot(t,vec3(.4,.5,.1))*4.6+.06;em=a*uS*.10*pow(max(dot(-v,uL),0.),3.);sp=.04;}
else if(m==9){{vec2 u=W.xz*2.6;float e=.12,q=ns(u+uT*.5)+.5*ns(u*2.3-uT*.7),qx=ns(u+vec2(e,0)+uT*.5)+.5*ns((u+vec2(e,0))*2.3-uT*.7),qz=ns(u+vec2(0,e)+uT*.5)+.5*ns((u+vec2(0,e))*2.3-uT*.7);n=normalize(n+.035*clamp(12./length(E-W),.15,1.)*vec3(q-qx,0,q-qz)/e);}rf=.55;a=vec3(.05,.22,.24);sp=1.2;gl=120.;if(W.z>134.){float s=W.z-136.5,x=W.x*.03;n=normalize(n+vec3(.05*cos(W.x*.10+uT*.6),0,.14*cos(s*.34+uT*.9+1.5*ns(vec2(x*2.,s*.05)))));a=mix(vec3(.10,.46,.42),vec3(.012,.13,.20),smoothstep(2.,70.,s));rf=mix(.22,.55,smoothstep(0.,40.,s));float bt=0.;for(int i=0;i<3;i++){float ph=fract(uT*.05+float(i)/3.),z=mix(26.,-1.,ph)+3.*(ns(vec2(x*2.+float(i)*7.,ph*.6))-.5)*2.,d=s-z;bt+=smoothstep(-.35,.15,d)*smoothstep(1.9+2.*ph,.2,d)*smoothstep(.35,.62,ns(W.xz*vec2(1.1,2.2)+uT*.2)+.35*ph)*smoothstep(0.,.35,ph)*smoothstep(1.,.93,ph);}bt+=.5*smoothstep(.70,.86,ns(W.xz*vec2(.25,.6)+uT*.15))*smoothstep(120.,30.,s)*.35;bt=clamp(bt,0.,1.);a=mix(a,vec3(.92,.95,.95),bt);rf*=1.-.9*bt;}}
else if(m==11){vec2 u=(abs(ON.x)>.6?O.zy:O.xy)*14.;vec2 id=floor(u),fu=fract(u)-.5;float q=h2(id),ln=q<.36?abs(fu.x):q<.62?abs(fu.y):q<.8?abs(abs(fu.x)-abs(fu.y))*.8+.03:9.;float nd=smoothstep(.2,.13,length(fu))*step(.86,q);float gg=max(smoothstep(.085,.03,ln),nd);em=vec3(.25,.95,.95)*gg*Q.y*(.8+.35*sin(uT*2.+q*20.));rf=.2;sp=1.;gl=70.;}
else if(m==10){rf=Q.x>0.?Q.x:.32;sp=1.;gl=90.;}
else if(m<20){sp=.1+Q.x*.8;gl=14.+Q.x*70.;rf=Q.x*.14;}
float nl=max(dot(n,uL),0.),s=nl>0.?shadow(n):0.;float me=0.;if(m==20&&Q.z>.5)me=Q.z>1.5?1.:clamp((1.-texture(TX,UV).a)*2.,0.,1.);vec3 uS_=uS,am0_;vec3 hv=normalize(v+uL);
float ao=ON.y<.5?mix(.62,1.,smoothstep(0.,1.6,W.y)):1.;
vec3 am=mix(uH*.34*vec3(1.,.93,.86),mix(uZ,uH,.35)*.62,n.y*.5+.5)*ao;
if(m==20||m==35||m==34){float q_=dot(am,vec3(.3,.6,.1));am=mix(am,q_*vec3(1.08,1.,.94),.72)+uS*(m==20?.045:.02);}am0_=am;if(me>.02){float nl0=nl,s0=s;vec3 am0=am;float wr=max((dot(n,uL)+.45)/1.45,0.);nl=mix(nl,wr*wr*.55+wr*.35,.8);s=mix(s,1.,smoothstep(.35,-.25,dot(n,uL)))*.34+.57;float al_=dot(am,vec3(.3,.6,.1));am=mix(am,al_*vec3(1.12,1.,.94),.8)*1.05;uS_=mix(uS,uS*vec3(.92,.90,.96),me);nl=mix(nl0*s0,nl*s,me);s=1.;am=mix(am0,am,me);}
vec3 c=a*(am+uS_*nl*s)+uS*sp*pow(max(dot(n,hv),0.),gl)*s*nl*.6;
if(m==20&&(Q.z>1.5||thA>.02)){vec3 cu_=c,US=uS*(1.-.30*uG.z);float ds=dot(normalize(N)*(Q.w>.5&&!gl_FrontFacing?-1.:1.),uL),sh=shadow(n);float nv=max(dot(n,v),0.);
if(Q.z<2.5){ // da sống: ánh sáng thấm đỏ vào trong da, da hơi bóng, môi ướt, mắt có nước
vec3 wr=clamp((vec3(ds)+vec3(.62,.48,.44))/vec3(1.62,1.48,1.44),0.,1.);float s2=mix(1.,sh,smoothstep(-.15,.4,ds))*(.62-.30*uG.z)+.38+.30*uG.z;
float al_=dot(am0_,vec3(.3,.6,.1));vec3 amb=mix(am0_,al_*vec3(1.16,1.,.92),.65)+US*((vec3(.098,.082,.076)+.075*uG.z)+.07*nv);c=a*(amb*1.02+US*wr*wr*.66*s2);
float hd=max(dot(n,hv),0.),fr=.04+.96*pow(1.-nv,5.);c+=US*(pow(hd,9.)*.045+pow(hd,34.)*.055*(.35+1.3*ns(O.xy*230.+O.z*70.))+pow(hd,70.)*.22*moiA)*(1.-matA)*daA*s2*max(ds+.2,0.);
c+=amb*pow(1.-nv,3.2)*vec3(.16,.12,.10)*(1.-matA)*daA;
if(matA>.5){c=a*(amb*1.15+US*.42*(.45+.55*s2));vec3 R=reflect(-v,n);c+=sky(vec3(R.x,abs(R.y),R.z))*.045;c+=US*pow(hd,420.)*1.6*s2;}
if(Q.z<1.5)c=mix(cu_,c,thA);
}else{ // tóc: bóng chạy ngang theo sợi, sợi trong tối hơn sợi ngoài
vec3 dp=dFdx(W),dq=dFdy(W);float vx=dFdx(UV.y),vy=dFdy(UV.y);vec3 Tt=dp*vx+dq*vy;Tt=normalize(Tt+n*1e-5);float g=fract(sin(floor(UV.x*150.)*12.9)*437.5)-.5;Tt=normalize(Tt+n*(g*.32));
float th=dot(Tt,hv),sn=sqrt(max(1.-th*th,0.));float wr=clamp((ds+.42)/1.42,0.,1.),s2=mix(1.,sh,smoothstep(-.1,.35,ds))*(.62-.30*uG.z)+.38+.30*uG.z;float al_=dot(am0_,vec3(.3,.6,.1));vec3 amb=mix(am0_,vec3(al_)*vec3(1.08,1.,.95),.6)+US*(.115+.08*nv);
c=a*(amb*1.05+US*wr*.70*s2);c+=US*s2*wr*(a*pow(sn,22.)*.42+vec3(1.,.96,.92)*(.05+a*.25)*pow(sn,90.)*.34);c+=a*US*pow(max(dot(-v,uL),0.),4.)*.55*s2;}}
if(uN>.02)for(int i=0;i<8;i++){vec3 d=L[i].xyz-W;float r=dot(d,d);vec3 l=d/sqrt(r);c+=(a+.02)*LC[i]*L[i].w*uN*(max(dot(n,l),0.)*.85+.15)/(1.+r*.07);}
if(rf>0.){vec3 R=reflect(-v,n);float fr=rf+(1.-rf)*pow(1.-max(dot(n,v),0.),5.)*min(1.,rf*3.);c=mix(c,m==32?env(R):sky(vec3(R.x,abs(R.y),R.z)),fr*(m==32?.9:.35+.65*max(s,.3)));}
c+=em;float d=length(E-W);vec3 fd=sky(normalize(vec3(W.x-E.x,abs(W.y-E.y)*.4+2.,W.z-E.z)));c=mix(c,fd,(1.-exp(-pow(d/310.,1.9)))*.88);o=vec4(tone(c),al);}`;
const SVS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=2)in mat4 M;uniform mat4 VP;void main(){gl_Position=VP*M*vec4(p,1);}`;
const SFS=`#version 300 es
precision mediump float;void main(){}`;
const QVS=`#version 300 es
precision highp float;out vec2 u;void main(){u=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(u,.99999,1);}`;
const QFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec3 X,Y,Z;${SKY}
void main(){vec3 d=normalize(u.x*X+u.y*Y-Z);vec3 c=sky(d);if(d.y>.02){vec2 p=d.xz/(d.y+.16)*1.3+uT*.004;float f=ns(p)*.53+ns(p*2.1)*.29+ns(p*4.7)*.18;
float k=smoothstep(.5,.82,f)*smoothstep(.02,.22,d.y);c=mix(c,mix(uH*1.15+uS*.13,uS*.35+uH*.6,smoothstep(.55,.95,f)),k*.75);
vec2 g=floor(d.xz/(d.y+.3)*160.);c+=step(.9965,h2(g))*uN*(1.-k)*.7;}
c+=uS*smoothstep(.9993,.9997,dot(d,uL))*4.*(1.-uN);o=vec4(tone(c),1);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}}
const P=prog(VS,FS),PS=prog(SVS,SFS),PQ=prog(QVS,QFS),emptyVAO=gl.createVertexArray();
/* ---- lô khối: mỗi lô giữ nhiều bản của các khối cơ bản ---- */
const meshes={};for(const k in GEO){const g=GEO[k],vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
 gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.ix),gl.STATIC_DRAW);meshes[k]={vb,ib,n:g.ix.length}}
class Batch{constructor(dyn){this.dyn=dyn;this.g={};for(const k in meshes){const vao=gl.createVertexArray(),b=gl.createBuffer(),m=meshes[k];gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
  gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,i*16);gl.vertexAttribDivisor(2+i,1)}this.g[k]={vao,b,a:[],n:0}}gl.bindVertexArray(null)}
 clear(){for(const k in this.g)this.g[k].a.length=0}
 add(k,M,col,kind=0,q=[0,0,0,0]){const c=typeof col==='number'?hex(col):col;this.g[k].a.push(...M,c[0],c[1],c[2],kind,q[0],q[1]||0,q[2]||0,q[3]||0)}
 up(){for(const k in this.g){const g=this.g[k];g.n=g.a.length/24;if(g.n){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.a),this.dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)}}}
 draw(){for(const k in this.g){const g=this.g[k];if(g.n){gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,meshes[k].n,gl.UNSIGNED_SHORT,0,g.n)}}gl.bindVertexArray(null)}}
// thành phố lớn chia thành ô, chỉ vẽ ô ở gần và ở trước mặt
const eyeV={x:0,z:0,dx:0,dz:-1,sh:false};
class City{constructor(){this.c={}}clear(){for(const k in this.c)this.c[k].b.clear()}
 add(k,M,...a){const x=Math.floor(M[12]/50),z=Math.floor(M[14]/50),n=x+','+z;(this.c[n]=this.c[n]||{x:x*50+25,z:z*50+25,b:new Batch(false)}).b.add(k,M,...a)}
 up(){for(const k in this.c)this.c[k].b.up()}
 draw(){for(const k in this.c){const c=this.c[k],x=c.x-eyeV.x,z=c.z-eyeV.z,d=Math.hypot(x,z);if(eyeV.sh?d<78:d<60||(d<330&&x*eyeV.dx+z*eyeV.dz>d*.45-45))c.b.draw()}}}
/* ---- bóng đổ ---- */
const SM=gl.createTexture(),FB=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,SM);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SM,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const AT=gl.createTexture();
function atlas(c){gl.bindTexture(gl.TEXTURE_2D,AT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
/* ---- vật liệu và mảng nhà bằng ảnh thật (Babylon.js Assets, CC BY 4.0) ---- */
const TMt=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,TMt);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,512,512,11);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);{const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,8);
 const c=[118,72,110,190,95,130,170,90,120,130,130],px=new Uint8Array(512*512*4);c.forEach((v,i)=>{px.fill(v);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,px)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}gl.activeTexture(gl.TEXTURE0);
const SRC=s=>(window.INL&&INL[s])||s,loadPic=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(s));i.src=SRC(s)});
let matN=0;Promise.allSettled([...Array(11)].map((_,i)=>loadPic('vatlieu/'+i+'.webp').then(im=>{gl.activeTexture(gl.TEXTURE5);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.activeTexture(gl.TEXTURE0);matN++}))).then(()=>{gl.activeTexture(gl.TEXTURE5);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE0)});
const GIO=`uniform float uT;
vec3 xoayX(vec3 p,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+o;}
vec3 dong(vec3 p){int k=int(c.a+.5);
if(k==34){float f=sin(uT*q.x+q.y);p.y+=abs(p.x)*f*q.z;p.x*=1.-.18*abs(f)*min(q.z,1.);}
if(k==35){int l=int(q.x);bool vay=fract(q.x)>.2;float ph=q.y,am=q.z;
if(l==0||l==3){float s=l==3?1.42:1.,H=.33*s;float ta=p.z<-.17*s?smoothstep(.17,.42,-p.z/s+max(0.,p.y/s-.36)):0.;
if(p.y<H){float w=smoothstep(H,H*.70,p.y),si=(p.z>0.?1.:-1.)*(p.x>0.?1.:-1.),a=am*.62*sin(ph+(si>0.?0.:3.1416)),d=H-p.y;p.z+=w*d*sin(a);p.y+=w*(d*(1.-cos(a))+max(0.,cos(ph+(si>0.?0.:3.1416)))*am*.05*s);}
if(p.z>.10*s&&p.y>.26*s){float w=smoothstep(.10*s,.24*s,p.z);p=xoayX(p,vec3(0,.42*s,.14*s),w*(q.w*.85+am*.05*sin(ph*2.)+(vay?-.16:0.)));p.x+=w*.012*sin(uT*1.3);}
p.x+=ta*sin(uT*(vay?15.:4.)+0.)*(vay?.13:.04)*s;p.y+=am*.014*s*sin(ph*2.)+.004*sin(uT*2.2)*smoothstep(.2,.4,p.y);}
else{float H=l==1?.17:.045;if(p.y<H){float w=smoothstep(H,H*.6,p.y),a=am*.7*sin(ph+(p.x>0.?0.:3.1416)),d=H-p.y;p.z+=w*d*sin(a);p.y+=w*max(0.,cos(ph+(p.x>0.?0.:3.1416)))*am*.03;}else{p=xoayX(p,vec3(0,H,0),q.w*(l==1?1.05:.8)*smoothstep(H,H*1.6,p.y));if(l==1&&p.z>.05)p.z+=.022*am*sin(ph*2.)*smoothstep(.22,.36,p.y);}}}
return p;}
vec3 gio(vec3 w){int k=int(c.a+.5);float g=.5+.5*sin(uT*.7+w.x*.06+w.z*.045);g=g*g;
if(k==31){float h=1.-uv.y;return vec3(sin(uT*1.9+w.x*.8+w.y*1.3),.5*sin(uT*2.7+w.z*.9),cos(uT*1.6+w.z*.8))*(.03+.10*g)*h;}
if(k==33){float t=p.z*p.z*q.y*.42;return vec3(sin(uT*1.3+q.x),.8*sin(uT*1.9+q.x*2.),cos(uT*1.1+q.x))*(.10+.30*g)*t+vec3(.22,-.06,.10)*g*t;}
if(k==36){float t=p.y*p.y;return vec3(sin(uT*2.3+w.x*1.1+w.z*.7)*.05+g*.11,-.02*g,cos(uT*1.9+w.z*1.2)*.04+g*.05)*t;}
if(k==37&&q.z>0.)return vec3(sin(uT*1.4+M[3].x*1.3+M[3].z),0.,cos(uT*1.1+M[3].z*1.7))*q.z*(.5-p.y)*(.4+g);
return vec3(0);}
`;
const TVS=VS.replace('out vec3 W','layout(location=8)in vec2 uv;out vec3 W').replace('UV=vec2(p.x+.5,.5-p.y)','UV=uv').replace('void main(){vec4 w=M*vec4(p,1);',GIO+'void main(){vec4 w=M*vec4(dong(p),1);w.xyz+=gio(w.xyz);'),PT=prog(TVS,FS),PTS=prog(TVS,`#version 300 es
precision mediump float;uniform highp sampler2D TX;in vec2 UV;flat in vec4 C,Q;void main(){vec2 u=UV;if(C.a>36.5){if(Q.w>.5)u.x=(u.x+Q.w-1.)*.125;else if(Q.w<-.5)u.y=(u.y-Q.w-1.)*.25;}if(texture(TX,u).a<.4)discard;}`);
const b64f=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
const texOf=im=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);return t};
// mỗi mẫu có một lưới và nhiều bản đặt khắp nơi
class Mau{constructor(v,ix,pic,npic,far){this.a=[];this.n=0;this.far=far;this.nx=ix.length;this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);for(const[l,n,o]of[[0,3,0],[1,3,12],[8,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,i*16);gl.vertexAttribDivisor(2+i,1)}gl.bindVertexArray(null);
  if(pic)loadPic(pic).then(i=>this.t=texOf(i)).catch(()=>{});else this.t=phang;if(npic)loadPic(npic).then(i=>this.nt=texOf(i)).catch(()=>{})}
 clear(){this.a.length=0}add(M,c,k,q){const h=typeof c==='number'?hex(c):c;this.a.push(...M,h[0],h[1],h[2],k,q[0],q[1]||0,q[2]||0,q[3]||0)}
 up(){this.n=this.a.length/24;gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.a),gl.STATIC_DRAW)}}
const MAU={},phang=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,phang);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);let texOn=true;
function drawTex(vp,setup){const P=setup?PT:PTS;gl.useProgram(P.p);if(setup)setup(P);else gl.uniform1f(P.u('uT'),tt);gl.uniformMatrix4fv(P.u('VP'),false,vp);gl.uniform1i(P.u('TX'),3);if(setup)gl.uniform1i(P.u('NX'),4);gl.disable(gl.CULL_FACE);
 for(const k in MAU){const m=MAU[k];if(!m.t||!m.n||!texOn&&!m.nguoi||m.kb&&!setup)continue;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,m.t);if(setup){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,m.nt||phang)}gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.nx,gl.UNSIGNED_SHORT,0,m.n)}gl.enable(gl.CULL_FACE);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}
/* ---- trời theo giờ: [giờ, đỉnh trời, chân trời, nắng, đêm] ---- */
const DAY=[[0,0x0a1230,0x26305c,0x3a4a78,1],[5,0x0c1636,0x3a3c62,0x3a4a78,1],[6.3,0x4a78b0,0xf0b48a,0xffb070,.3],[9,0x2f78cc,0xa9cdea,0xfff0d8,0],[14,0x2c76c4,0xa6cfe8,0xfff2dc,0],[16.5,0x3473bd,0xe2c7a4,0xffd69c,0],[17.6,0x3d68a4,0xf0b48c,0xf7b27c,.12],[18.4,0x2b3f78,0xd8838a,0xb06a70,.6],[19.3,0x0d2444,0x2f4a78,0x3a5a80,1],[24,0x0a1c34,0x24406a,0x3a5a80,1]];
function skyAt(h){let i=0;while(DAY[i+1][0]<h)i++;const a=DAY[i],b=DAY[i+1],t=(h-a[0])/(b[0]-a[0]),m=(x,y)=>{const p=hex(x),q=hex(y);return p.map((c,j)=>c+(q[j]-c)*t)};
 const N=a[4]+(b[4]-a[4])*t,e=Math.sin(Math.PI*(h-6)/12),S=m(a[3],b[3]).map(c=>c*(3.1-N*2.3));
 const an=Math.PI*(h-6)/12;return{Z:m(a[1],b[1]),H:m(a[2],b[2]),S,N,L:norm(h>18.7||h<5.6?[.45,.8,.5]:[Math.cos(an)*.95,Math.max(.2,e),.5])}}
let scale=1,W_=0,H_=0;
function size(){const d=Math.min(devicePixelRatio||1,window.netCao?3:2)*scale;W_=Math.max(1,Math.round(innerWidth*d));H_=Math.max(1,Math.round(innerHeight*d));cv.width=W_;cv.height=H_}let co_=0;addEventListener('resize',()=>{clearTimeout(co_);co_=setTimeout(()=>requestAnimationFrame(()=>{size()}),60)});size();
let VPm=new Float32Array(16),SPm=null,odd=0,lastF=null;
function render(solid,ghost,eye,at,focus,hour,time,lamps,cols){
 const ph_=(window.phim||0)**2*(3-2*(window.phim||0)),s=skyAt(hour),f=(innerHeight>innerWidth?1.12:.92)*(1-ph_)+.66*ph_,V=look(eye,at);VPm=mul(persp(f,W_/H_,.15,420),V);
 const u=36,c=[focus[0],0,focus[2]],LV=look(c.map((x,i)=>x+s.L[i]*90),c);const st=2*u/2048;LV[12]=Math.round(LV[12]/st)*st;LV[13]=Math.round(LV[13]/st)*st;// bóng đổ vẽ lại cách một khung hình cho nhẹ máy
 const redo=!SPm||(odd^=1)||!lastF||Math.hypot(focus[0]-lastF[0],focus[2]-lastF[2])>3;if(redo){SPm=mul(ortho(u,1,190),LV);lastF=focus}const SP=SPm;
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
 if(redo){gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u('VP'),false,SP);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);eyeV.sh=true;eyeV.x=focus[0];eyeV.z=focus[2];solid.forEach(b=>b.draw());drawPeople('sh',SP);drawTex(SP,null);eyeV.sh=false;gl.disable(gl.POLYGON_OFFSET_FILL)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W_,H_);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 eyeV.x=eye[0];eyeV.z=eye[2];{const q=norm([at[0]-eye[0],0,at[2]-eye[2]]);eyeV.dx=q[0];eyeV.dz=q[2]}
 const com=p=>{gl.uniform3fv(p.u('uZ'),s.Z);gl.uniform3fv(p.u('uH'),s.H);gl.uniform3fv(p.u('uS'),s.S);gl.uniform3fv(p.u('uL'),s.L);gl.uniform1f(p.u('uN'),s.N);gl.uniform1f(p.u('uT'),time)};
 gl.useProgram(P.p);com(P);gl.uniformMatrix4fv(P.u('VP'),false,VPm);gl.uniformMatrix4fv(P.u('SP'),false,SP);gl.uniform3fv(P.u('E'),eye);gl.uniform4fv(P.u('L'),lamps);gl.uniform3fv(P.u('LC'),cols);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SM);gl.uniform1i(P.u('SM'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,AT);gl.uniform1i(P.u('AT'),1);gl.uniform1i(P.u('TX'),3);gl.uniform1i(P.u('NX'),4);gl.uniform1i(P.u('TM'),5);gl.activeTexture(gl.TEXTURE0);
 solid.forEach(b=>b.draw());const pset=p=>{com(p);gl.uniformMatrix4fv(p.u('SP'),false,SP);gl.uniform3fv(p.u('E'),eye);gl.uniform4fv(p.u('L'),lamps);gl.uniform3fv(p.u('LC'),cols);gl.uniform1i(p.u('SM'),0);gl.uniform1i(p.u('AT'),1);gl.uniform1i(p.u('TM'),5)};drawTex(VPm,pset);if(ph_)chiVe='nen';drawPeople('so',VPm,pset);
 gl.useProgram(PQ.p);com(PQ);const t=Math.tan(f/2),A=W_/H_;gl.uniform3f(PQ.u('X'),V[0]*t*A,V[4]*t*A,V[8]*t*A);gl.uniform3f(PQ.u('Y'),V[1]*t,V[5]*t,V[9]*t);gl.uniform3f(PQ.u('Z'),V[2],V[6],V[10]);
 gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);if(ph_){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);drawPeople('gh',VPm,pset);gl.useProgram(P.p);ghost.draw();gl.disable(gl.BLEND);moNen(ph_);chiVe='chinh';drawPeople('so',VPm,pset)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);drawPeople('gh',VPm,pset);chiVe='';if(!ph_){gl.useProgram(P.p);ghost.draw()}gl.disable(gl.BLEND)}
// phía sau mờ như ống kính phim
let NEN=null;function moNen(k){if(!NEN)NEN={p:prog(`#version 300 es
precision highp float;out vec2 u;void main(){u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(u*2.-1.,0.,1);}`,`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec3 K;void main(){vec3 c=vec3(0);float w=0.;float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*6.283;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),a=float(i)*2.39996+g;vec3 s=textureLod(T,u+vec2(cos(a),sin(a))*r*K.xy,K.z).rgb;float b=1.+3.*pow(max(s.r,max(s.g,s.b)),6.);c+=s*b;w+=b;}c/=w;c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.10*K.z/3.);o=vec4(c*mix(1.,.90,K.z/3.),1);}`),t:gl.createTexture()};
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,NEN.t);if(NEN.w!==W_||NEN.h!==H_){NEN.w=W_;NEN.h=H_;gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,W_,H_,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}else gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W_,H_);gl.generateMipmap(gl.TEXTURE_2D);
 gl.useProgram(NEN.p.p);gl.uniform1i(NEN.p.u('T'),0);const r=.016*k;gl.uniform3f(NEN.p.u('K'),r*H_/W_*(W_<H_?1:1),r,3*k);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.bindTexture(gl.TEXTURE_2D,SM)}
function project(x,y,z){const m=VPm,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<.3)return null;return[(( m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*innerWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*innerHeight,w]}
