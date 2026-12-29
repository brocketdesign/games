// The 3D engine of Quiet Bird: no library, no image files. One sun with soft shadows, a lake that mirrors the world,
// fog, wind, glow and sun rays. Everything flies towards -z. The river bends in the shader, so the game itself is a straight line.
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const M4={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 move:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 size:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 persp(fy,asp,n,f){const t=1/Math.tan(fy/2);return[t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]},
 ortho:(s,n,f)=>[1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
 basis(e,t){const n=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},z=n([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=n([z[2],0,-z[0]]);return[x,[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],z]},
 look(e,t){const[x,y,z]=M4.basis(e,t),d=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1]}
};
const all=(...m)=>m.reduce(M4.mul);

/* ---------- shaders ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
`;
// what every shader knows about the moment: sun, sky colours, fog, camera
const AIR=`uniform vec3 E,D,sunC,topC,horC,ambS,ambG,fogC;uniform float night,time;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 tone(vec3 x){x*=.82;x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(.4545));}
float over(vec3 c){return clamp((dot(c,vec3(.3,.5,.2))-1.05)*.55,0.,1.);}
vec3 haze(vec3 d){float s=max(dot(d,D),0.);return fogC+sunC*(.09*pow(s,5.)+.08*pow(s,24.))*(1.-night*.6);}
float fogk(vec3 w,float r){float a=1.-exp(-pow(r*.0067,2.2));float low=exp(-max(w.y,0.)*.28)*(1.-exp(-r*.009))*.24;return clamp(a+low*(1.-a),0.,1.);}
`;
const VS=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 g;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;
uniform mat4 M,V,S;uniform vec4 B;uniform float time,fur;out vec3 w,N,C,L;out vec2 G;out vec4 sh;
void main(){vec3 q=p;
#ifdef FUR
 q+=n*fur*.17+vec3(0.,-.05,.07)*fur*fur;
#endif
 float cs=cos(i1.x),sn=sin(i1.x);mat3 R=mat3(cs,0,-sn,0,1,0,sn,0,cs);q=R*(q*vec3(i0.w,i0.w*i1.w,i0.w))+i0.xyz;vec4 u=M*vec4(q,1.);
 if(g.x>0.){float a=time*1.3+u.x*.23+u.z*.19;u.x+=g.x*(sin(a)+.45*sin(a*2.7+q.y))*.2;u.z+=g.x*cos(a*.8)*.1;u.y+=g.x*sin(a*3.1+u.x*3.)*.035;}
 w=u.xyz;L=p;N=mat3(M)*(R*n);C=c*c*i1.y;G=g;sh=S*vec4(u.xyz+normalize(N)*.07,1.);
 float d=max(B.y-u.z,0.);u.x+=B.x*d*d;gl_Position=V*u;}`;
const FS=HEAD+AIR+`in vec3 w,N,C,L;in vec2 G;in vec4 sh;uniform sampler2DShadow T;uniform float fur,soft;out vec4 o;
float shadow(){vec3 q=sh.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
#ifdef MIRROR
 return texture(T,q);
#else
 float a=h1(vec3(gl_FragCoord.xy,1.))*6.283,s=0.;vec2 r=vec2(cos(a),sin(a))*soft;s+=texture(T,q+vec3(r,0));s+=texture(T,q+vec3(-r,0));r=vec2(-r.y,r.x)*.62;s+=texture(T,q+vec3(r,0));s+=texture(T,q+vec3(-r,0));s+=texture(T,q);
 vec2 e=abs(q.xy-.5)*2.;return mix(s*.2,1.,smoothstep(.82,1.,max(e.x,e.y)));
#endif
}
void main(){
#ifdef MIRROR
 if(w.y<-.06)discard;
#endif
 vec3 n=normalize(N),v=E-w;float r=length(v);v/=r;vec3 c=C;int m=int(G.y+.5);float gl=0.;
#ifdef FUR
 vec3 k=L*26.;float t=h1(floor(k))*.75+h1(floor(k*1.9))*.35;if(t<fur*1.02)discard;c*=mix(.62,1.12,fur)*(.92+.16*t);
#endif
 if(m==4){vec3 e=c*mix(vec3(.75),vec3(1.9,1.05,.5),night);o=vec4(tone(mix(e,haze(-v),fogk(w,r)*.7)),over(e)+.35*night);return;}
 if(m==2){float a=ns(L*vec3(1.1,3.4,1.1)+3.),b=ns(L*5.3),e=ns(L*vec3(2.6,11.,2.6));c*=.38+.55*a+.3*b+.28*e;c=mix(c,c*vec3(1.12,.95,.78),smoothstep(.5,.8,b));n=normalize(n+vec3(b-.5,(e-.5)*.7,a-.5)*.75);float mo=smoothstep(.36,.66,n.y*.8+(a-.5)*1.1+(b-.5)*.5);c=mix(c,vec3(.13,.25,.05)*(.7+.6*b),mo);c*=mix(.5,1.,smoothstep(0.,.9,w.y));gl=.25*(1.-smoothstep(0.,.9,w.y));}
 if(m==3){float a=ns(w*.35),b=ns(w*2.3);vec3 gr=mix(vec3(.10,.24,.035),vec3(.27,.38,.07),a)*(.75+.5*b);vec3 sa=vec3(.50,.40,.26)*(.8+.3*b);c=mix(sa,gr,smoothstep(.12,.55,w.y+(b-.5)*.35));c*=mix(.45,1.,smoothstep(-.5,.18,w.y));}
 float s=shadow(),d=dot(n,D),li;vec3 col;vec3 amb=mix(ambG,ambS,n.y*.5+.5);float back=pow(max(dot(-v,D),0.),3.);
 if(m==1){li=clamp(d*.55+.45,0.,1.);li*=li;col=c*(sunC*li*mix(.12,1.,s)+amb)+c*c*sunC*back*s*1.5;}
 else if(m==5){li=clamp(d*.62+.38,0.,1.);li*=li;float rim=pow(1.-max(dot(n,v),0.),2.6);col=c*(sunC*li*mix(.2,1.,s)*.95+amb*mix(.55,1.35,n.y*.5+.5))+c*sunC*rim*(.3+back)*.5*mix(.4,1.,s);}
 else{li=max(d,0.);col=c*(sunC*li*s+amb);vec3 hh=normalize(D+v);float e=m==6?90.:28.;col+=sunC*pow(max(dot(n,hh),0.),e)*(m==6?.9:.06+gl)*s;}
 float f=fogk(w,r);col=mix(col,haze(-v),f);o=vec4(tone(col),over(col)*.6);}`;
const SVS=HEAD+`layout(location=0)in vec3 p;layout(location=3)in vec2 g;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;uniform mat4 M,S;uniform float time;
void main(){float cs=cos(i1.x),sn=sin(i1.x);vec3 q=mat3(cs,0,-sn,0,1,0,sn,0,cs)*(p*vec3(i0.w,i0.w*i1.w,i0.w))+i0.xyz;vec4 u=M*vec4(q,1.);if(g.x>0.){float a=time*1.3+u.x*.23+u.z*.19;u.x+=g.x*(sin(a)+.45*sin(a*2.7+q.y))*.2;u.z+=g.x*cos(a*.8)*.1;}gl_Position=S*u;}`;
const SFS=HEAD+`void main(){}`;
const QVS=HEAD+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const SKY=HEAD+AIR+`in vec2 uv;uniform vec3 X,Y,Z;uniform vec2 tn;uniform float mir,pan;out vec4 o;
float fb(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 q=uv*2.-1.;vec3 d=normalize(X*q.x*tn.x+Y*q.y*tn.y-Z);d.y*=mir;float h=max(d.y,0.),s=max(dot(d,D),0.);
 vec3 c=mix(horC,topC,1.-exp(-h*3.6));c+=sunC*(.03*pow(s,4.)+.09*pow(s,28.)+.28*pow(s,260.));
 if(night>.01){vec3 g=d*150.;float st=h1(floor(g));vec3 f=fract(g)-.5;c+=vec3(.8,.9,1.)*smoothstep(.985,1.,st)*smoothstep(.36,.0,length(f))*night*(.6+.4*sin(time*2.+st*900.))*smoothstep(.05,.3,h)*1.6;}
 float disc=smoothstep(mix(.99935,.99968,1.-night),mix(.99955,.9999,1.-night),s);
 vec3 cp=vec3(d.xz/(h+.16)*1.15+vec2(pan*2.+time*.006,time*.004),time*.01);float cov=0.,cl2=0.;if(h>.02){cov=smoothstep(.44,.68,fb(cp,mir>0.?4:3))*smoothstep(.02,.2,h);if(cov>0.)cl2=smoothstep(.40,.74,fb(cp+vec3(D.xz*.16,0.),2));}
 vec3 cc=mix(horC*.9+sunC*.24,mix(topC,horC,.55)*.75,cl2*.75)+sunC*pow(s,8.)*.35*(1.-cl2);c+=sunC*disc*mix(5.,2.6,night)*(1.-cov*.85);c=mix(c,cc,cov*mix(.85,.4,night));
 float az=atan(d.x,-d.z)+pan;if(d.y<.3)for(int i=0;i<3;i++){float k=float(i),t=az*(2.2+k*1.3)+k*19.;float ri=(.17-.045*k)*(.35+ns(vec3(t*1.6,k,0.))*.9+.28*ns(vec3(t*5.,k,3.))+.1*ns(vec3(t*17.,k,5.)));float in_=1.-smoothstep(ri-.0025,ri+.0025,d.y);vec3 mc=mix(mix(topC,ambS,.5)*.42,haze(d),.72-.17*k+.25*(1.-smoothstep(0.,.13,h)));c=mix(c,mc,in_);}
 c=mix(c,haze(d),1.-smoothstep(-.01,.05,d.y));o=vec4(tone(c),clamp(over(c)+disc,0.,1.));}`;
const WVS=HEAD+`layout(location=0)in vec3 p;layout(location=2)in vec3 c;uniform mat4 M,V,S;uniform vec4 B;out vec3 w;out float dp;out vec4 sh;
void main(){vec4 u=M*vec4(p,1.);w=u.xyz;dp=c.x;sh=S*u;float d=max(B.y-u.z,0.);u.x+=B.x*d*d;gl_Position=V*u;}`;
const WFS=HEAD+AIR+`in vec3 w;in float dp;in vec4 sh;uniform sampler2D R;uniform sampler2DShadow T;uniform vec2 res;uniform vec4 rip[10];out vec4 o;
vec2 gr(vec2 p,float t){float e=.12;float a=ns(vec3(p,t));return vec2(ns(vec3(p+vec2(e,0),t))-a,ns(vec3(p+vec2(0,e),t))-a)/e;}
void main(){vec3 v=E-w;float r=length(v);v/=r;float far=1./(1.+r*.035);
 vec2 n=gr(w.xz*vec2(.55,.32)+time*.12,time*.35)*.05+gr(w.xz*vec2(1.9,1.2)-time*.2,time*.6)*.045*far;
 for(int i=0;i<10;i++){vec4 k=rip[i];if(k.w<=0.)continue;vec2 q=w.xz-k.xy;float d=length(q)+.001,f=d-k.z*2.6;n+=q/d*sin(f*5.5)*exp(-f*f*1.1)*k.w*exp(-k.z*.95)*.32;}
 vec3 N=normalize(vec3(-n.x,1.,-n.y));vec3 q=sh.xyz*.5+.5;float s=1.;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&q.z<1.){vec2 j=n*.02;s=.25*(texture(T,q+vec3(j+vec2(.0008,0),0))+texture(T,q+vec3(j-vec2(.0008,0),0))+texture(T,q+vec3(j+vec2(0,.0008),0))+texture(T,q+vec3(j-vec2(0,.0008),0)));vec2 e=abs(q.xy-.5)*2.;s=mix(s,1.,smoothstep(.8,1.,max(e.x,e.y)));}
 vec2 uv=gl_FragCoord.xy/res+vec2(n.x,-abs(n.y)*1.3)*mix(.3,.8,far);vec4 m=texture(R,clamp(uv,.002,.998));
 float F=.40+.60*pow(1.-max(dot(N,v),0.),2.2);float de=smoothstep(0.,1.5,dp);
 vec3 body=mix(mix(vec3(.40,.36,.22),vec3(.10,.33,.28),smoothstep(0.,.45,dp)),vec3(.012,.085,.115),de)*(sunC*.24*mix(.3,1.,s)*max(D.y+.25,0.)+ambS*.95);
 float ca=ns(vec3(w.xz*1.7+n*6.,time*.7));body+=sunC*pow(1.-abs(ca-.5)*2.,9.)*.05*(1.-de*.75)*s;
 vec3 c=mix(tone(body),m.rgb*mix(.86,1.,s),F);
 vec3 H=normalize(D+v);vec3 N2=normalize(vec3(-n.x*2.2,1.,-n.y*2.2));float sp=pow(max(dot(N2,H),0.),420.)*s;float tw=sp>.004?step(.52,ns(vec3(w.xz*5.,time*1.6))):0.;c+=tone(sunC)*sp*tw*.95;
 float fo=smoothstep(.34,.0,dp+(ns(vec3(w.xz*2.4,time*.25))-.5)*.34);c=mix(c,tone(sunC*.32+ambS*.9),fo*.5);
 c=mix(c,tone(haze(-v)),fogk(w,r)*.62);o=vec4(c,m.a*F*.7+sp*tw*.8);if(dp<-.03)discard;}`;
// petals, seeds, fireflies, drops: small squares that face the camera
const PVS=HEAD+`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec2 k;uniform mat4 V;uniform vec3 X,Y,E;uniform vec4 B;out vec2 u;out vec4 c;out float ki;out vec3 w;
void main(){u=q;c=b;ki=k.x;float s=sin(k.y),t=cos(k.y);vec2 e=vec2(q.x*(k.x==1.?.35+.65*abs(cos(k.y*.7)):1.),q.y);e=k.x==0.?e:vec2(e.x*t-e.y*s,e.x*s+e.y*t);vec3 p=a.xyz+(X*e.x+Y*e.y)*a.w;w=p;c*=smoothstep(1.2,4.,distance(p,E));float d=max(B.y-p.z,0.);p.x+=B.x*d*d;gl_Position=V*vec4(p,1.);}`;
// kinds: 0 glow, 1 petal, 2 dandelion seed, 3 soft puff
const PFS=HEAD+AIR+`in vec2 u;in vec4 c;in float ki;in vec3 w;out vec4 o;
void main(){float r=length(u),a;if(r>1.)discard;
 if(ki<.5){a=exp(-r*r*5.)-.0067;float k=exp(-r*r*60.);o=vec4(c.rgb*(a*.55+k*1.4)*c.a,(a*.35+k)*c.a);return;}
 if(ki<1.5){float x=abs(u.x)*(1.35+.5*u.y),y=u.y;a=smoothstep(1.,.82,length(vec2(x*1.15,y)));vec3 l=tone(c.rgb*c.rgb*(sunC*.5+ambS*.9)*(.75+.3*u.y));o=vec4(l*a,0.)*c.a;o.a=a*c.a;o.a*=1.;}
 else if(ki<2.5){float an=atan(u.y,u.x),ray=pow(abs(cos(an*6.)),14.)*smoothstep(1.,.75,r)*smoothstep(.1,.25,r);float tip=smoothstep(.12,.0,abs(r-.82))*pow(abs(cos(an*6.)),5.);float core=smoothstep(.2,.1,r);a=clamp(ray*.7+tip+core,0.,1.);float gw=exp(-r*r*5.)-.0067;o=vec4((c.rgb*a+c.rgb*gw*.55)*c.a,a*c.a*.75);return;}
 else{a=(1.-r*r);a*=a;vec3 l=tone(c.rgb*(sunC*.3+ambS));o=vec4(l*a*c.a,a*c.a);}}`;
const BRIGHT=HEAD+`in vec2 uv;uniform sampler2D R;uniform vec2 px;out vec4 o;void main(){vec4 s=vec4(0);for(int i=0;i<4;i++){vec4 t=texture(R,uv+px*(vec2(i&1,i>>1)*2.-1.));s+=vec4(t.rgb*t.a,t.a);}o=s*.25;}`;
const BLUR=HEAD+`in vec2 uv;uniform sampler2D R;uniform vec2 px;out vec4 o;void main(){o=texture(R,uv)*.227+(texture(R,uv+px*1.385)+texture(R,uv-px*1.385))*.316+(texture(R,uv+px*3.23)+texture(R,uv-px*3.23))*.0703;}`;
const RAYS=HEAD+`in vec2 uv;uniform sampler2D R;uniform vec2 px;out vec4 o;void main(){vec2 d=(px-uv)*.8/22.,p=uv+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);vec4 s=vec4(0);float k=1.;for(int i=0;i<22;i++){s+=texture(R,p)*k;p+=d;k*=.95;}o=s/15.;}`;
const LAST=HEAD+`in vec2 uv;uniform sampler2D R,P,Q;uniform float ray,lift;out vec4 o;void main(){vec3 c=texture(R,uv).rgb;c+=texture(P,uv).rgb*.62;c+=texture(Q,uv).rgb*ray;float l=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(l),c,1.16),0.,1.);c=mix(c,c*c*(3.-2.*c),.32);vec2 q=uv-.5;c*=1.-dot(q,q)*.42;c=c/(1.+max(c-.92,0.)*.6);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c+lift,1.);}`;

class Engine{
 constructor(cv){const gl=this.gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL2');this.cv=cv;this.stats={draws:0,tris:0};
  this.main=this.prog(VS,FS);this.mirror=this.prog(VS,FS,'MIRROR');this.furry=this.prog(VS,FS,'FUR');this.shade=this.prog(SVS,SFS);this.sky=this.prog(QVS,SKY);this.water=this.prog(WVS,WFS);this.dust=this.prog(PVS,PFS);this.bright=this.prog(QVS,BRIGHT);this.blur=this.prog(QVS,BLUR);this.rays=this.prog(QVS,RAYS);this.last=this.prog(QVS,LAST);
  this.none=gl.createVertexArray();this.SH=2048;this.stex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.stex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,this.SH,this.SH);
  for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
  this.sfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.sfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.stex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  {const x=gl.getExtension('WEBGL_debug_renderer_info'),n=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'';this.weak=/Intel|Mali|Adreno|PowerVR|Swift|llvm/i.test(n);this.samples=Math.min(this.weak?2:4,gl.getParameter(gl.MAX_SAMPLES))}this.dustMax=700;this.dustData=new Float32Array(this.dustMax*10);this.dustN=0;
  this.dva=gl.createVertexArray();gl.bindVertexArray(this.dva);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.dbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.dbuf);gl.bufferData(gl.ARRAY_BUFFER,this.dustData.byteLength,gl.DYNAMIC_DRAW);[[1,4,0],[2,4,16],[3,2,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(i,1)});gl.bindVertexArray(null);gl.depthFunc(gl.LEQUAL)}
 prog(a,b,def){const gl=this.gl,p=gl.createProgram(),d=s=>def?s.replace('#version 300 es\n','#version 300 es\n#define '+def+'\n'):s;for(const[t,s]of[[gl.VERTEX_SHADER,d(a)],[gl.FRAGMENT_SHADER,d(b)]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error('shader: '+gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link: '+gl.getProgramInfoLog(p));
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
 share(v){const n=v.length/11,F=new Float32Array(v),out=new Float32Array(v.length),ix=new Uint32Array(n),H=new Map,I=new Int32Array(F.buffer);let c=0;for(let i=0;i<n;i++){let h=17;for(let k=0;k<11;k++)h=Math.imul(h^I[i*11+k],0x01000193)^(h>>>15);let j=H.get(h),ok=j!==undefined;if(ok)for(let k=0;k<11;k++)if(out[j*11+k]!==F[i*11+k]){ok=false;break}if(!ok){j=c++;out.set(F.subarray(i*11,i*11+11),j*11);H.set(h,j)}ix[i]=j}return[out.slice(0,c*11),ix]}
 // several VAOs can share one shape: each has its own list of copies [x,y,z,size, turn,brightness,0,stretch]
 mesh(s,copies){const gl=this.gl,m={n:s.v.length/11,k:copies?copies.length/8:0,a:gl.createVertexArray()};gl.bindVertexArray(m.a);if(!s.buf){const[v,ix]=this.share(s.v);s.buf=gl.createBuffer();s.ix=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,s.ix);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}else{gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,s.ix)}
  [[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)});
  if(copies){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(copies),gl.STATIC_DRAW);for(const[i,o]of[[4,0],[5,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(i,1)}}gl.bindVertexArray(null);return m}
 target(w,h,ms){const gl=this.gl,t={w,h,fb:gl.createFramebuffer(),tex:gl.createTexture(),rb:[]};gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
  const rb=(f,at,n)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);n?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);t.rb.push(r)};
  if(ms===0)rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,0);if(ms>0){t.ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,t.ms);rb(gl.RGBA8,gl.COLOR_ATTACHMENT0,ms);rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,ms)}return t}
 drop(t){const gl=this.gl;if(!t)return;gl.deleteTexture(t.tex);gl.deleteFramebuffer(t.fb);if(t.ms)gl.deleteFramebuffer(t.ms);t.rb.forEach(r=>gl.deleteRenderbuffer(r))}
 fit(w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));const key=w+'x'+h+'x'+this.samples;if(this.key==key)return;this.key=key;this.cv.width=w;this.cv.height=h;[this.A,this.Rf,this.P,this.Q,this.K].forEach(t=>this.drop(t));const f=(k)=>[Math.max(2,Math.round(w/k)),Math.max(2,Math.round(h/k))];
  this.A=this.target(w,h,this.samples);this.Rf=this.target(...f(2.2),0);this.P=this.target(...f(4));this.Q=this.target(...f(4));this.K=this.target(...f(4))}
 use(p,o){const gl=this.gl,u=p.u;gl.useProgram(p.p);for(const k in o){const l=u[k],v=o[k];if(l===undefined)continue;if(typeof v=='number')gl.uniform1f(l,v);else if(v.length==2)gl.uniform2fv(l,v);else if(v.length==3)gl.uniform3fv(l,v);else if(v.length==4)gl.uniform4fv(l,v);else if(v.length==40)gl.uniform4fv(l,v);else gl.uniformMatrix4fv(l,false,v)}
  if(u.T!==undefined)gl.uniform1i(u.T,1);if(u.R!==undefined)gl.uniform1i(u.R,0);if(u.P!==undefined)gl.uniform1i(u.P,2);if(u.Q!==undefined)gl.uniform1i(u.Q,3)}
 tex(i,t){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0)}
 put(p,list){const gl=this.gl;for(const[m,x]of list){gl.uniformMatrix4fv(p.u.M,false,x);gl.bindVertexArray(m.a);if(m.k)gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.k);else{gl.vertexAttrib4f(4,0,0,0,1);gl.vertexAttrib4f(5,0,1,0,1);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}this.stats.draws++;this.stats.tris+=m.n/3*(m.k||1)}}
 speck(x,y,z,s,r,g,b,a,kind=0,turn=0){if(this.dustN>=this.dustMax)return;this.dustData.set([x,y,z,s,r,g,b,a,kind,turn],this.dustN++*10)}
 // o: eye, at, fov, focus[x,z], air (colours), time, bend, pan, rip, lists: solid (all), mirror, shadow, water, fur
 draw(o){const gl=this.gl,{w,h}=this.A,D=o.air.D,asp=w/h;this.stats.draws=this.stats.tris=0;const HS=36,st=HS*2/this.SH*8,f=[Math.round(o.focus[0]/st)*st,4,Math.round(o.focus[1]/st)*st];
  const S=M4.mul(M4.ortho(HS,1,190),M4.look([f[0]+D[0]*95,f[1]+D[1]*95,f[2]+D[2]*95],f)),view=M4.look(o.eye,o.at),V=M4.mul(M4.persp(o.fov,asp,.3,420),view),[X,Y,Z]=M4.basis(o.eye,o.at),B=[o.bend,o.eye[2],0,0],ty=Math.tan(o.fov/2),tn=[ty*asp,ty];
  const air={...o.air,E:o.eye,time:o.time,S,B,soft:1.5/this.SH,fur:0,pan:o.pan};
  // 1. what the sun sees
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,this.sfb);gl.viewport(0,0,this.SH,this.SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);this.use(this.shade,{S,time:o.time});this.put(this.shade,o.shadow);gl.disable(gl.POLYGON_OFFSET_FILL);
  this.tex(1,this.stex);
  const sky=(mir)=>{gl.depthMask(false);this.use(this.sky,{...air,X,Y,Z,tn,mir});gl.bindVertexArray(this.none);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)};
  // 2. the world upside down, for the lake
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.Rf.fb);gl.viewport(0,0,this.Rf.w,this.Rf.h);gl.clear(gl.DEPTH_BUFFER_BIT);this.use(this.mirror,{...air,V:M4.mul(V,M4.size(1,-1,1))});this.put(this.mirror,o.mirror);sky(-1);
  // 3. the world
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.A.ms||this.A.fb);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);this.use(this.main,{...air,V});this.put(this.main,o.solid);
  if(o.fur.length)for(let i=0;i<=11;i++){this.use(this.furry,{...air,V,fur:i/11});this.put(this.furry,o.fur)}
  sky(1);
  // alpha carries glow, so nothing here is drawn see-through: the lake's shallow edge is only a colour
  this.tex(0,this.Rf.tex);gl.depthMask(true);this.use(this.water,{...air,V,res:[w,h],rip:o.rip});this.put(this.water,o.water);
  gl.enable(gl.BLEND);gl.depthMask(false);
  if(this.dustN){gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.bindBuffer(gl.ARRAY_BUFFER,this.dbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.dustData,0,this.dustN*10);this.use(this.dust,{...air,V,X,Y});gl.bindVertexArray(this.dva);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.dustN)}this.dustN=0;
  // 4. glow and sun rays
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);if(this.A.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.A.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.A.fb);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.A.ms);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
  gl.bindVertexArray(this.none);const pass=(p,src,dst,u)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.fb:null);gl.viewport(0,0,dst?dst.w:w,dst?dst.h:h);this.tex(0,src.tex);this.use(p,u);gl.drawArrays(gl.TRIANGLES,0,3)};
  const P=this.P,Q=this.Q,K=this.K;pass(this.bright,this.A,P,{px:[1/w,1/h]});
  const c=[0,1,2,3].map(r=>V[r]*D[0]+V[4+r]*D[1]+V[8+r]*D[2]),sx=c[0]/c[3]*.5+.5,sy=c[1]/c[3]*.5+.5,on=c[3]>0?smooth(1.1,.45,Math.max(Math.abs(sx-.5),Math.abs(sy-.5))):0;
  if(on>0)pass(this.rays,P,K,{px:[sx,sy]});
  for(const k of[1,2.4]){pass(this.blur,P,Q,{px:[k/P.w,0]});pass(this.blur,Q,P,{px:[0,k/P.h]})}
  this.tex(2,P.tex);this.tex(3,K.tex);pass(this.last,this.A,null,{ray:on*mix(.55,.25,o.air.night),lift:0})}
}
