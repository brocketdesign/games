// A tiny 3D engine: no library, no image files. Shapes are built from code, coloured per corner, lit with one shadow-casting sun.
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>a-TAU*Math.round(a/TAU);

/* ---------- 4x4 matrices, column by column ---------- */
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
 look(e,t){const n=(a)=>{const l=Math.hypot(...a);return a.map(v=>v/l)},z=n([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=n([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]}
};

/* ---------- shape builder ---------- */
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
// surfaces the shader knows: 0 plain, 1 tablecloth, 2 bread, 3 floor tiles, 4 glowing, 5 road
class Shape{
 constructor(){this.v=[];this.m=M4.id();this.st=[];this.col=[1,1,1];this.gloss=.15;this.mat=0}
 paint(h,gloss=.15,mat=0){this.col=hex(h);this.gloss=gloss;this.mat=mat;return this}
 at(f,...ms){const o=this.m;for(const m of ms)this.m=M4.mul(this.m,m);f(this);this.m=o;return this}
 p(a,n){const m=this.m,[x,y,z]=a,[i,j,k]=n;
  // normals use the cofactor matrix, so squashed shapes are still lit correctly
  const nx=(m[5]*m[10]-m[9]*m[6])*i+(m[9]*m[2]-m[1]*m[10])*j+(m[1]*m[6]-m[5]*m[2])*k,ny=(m[8]*m[6]-m[4]*m[10])*i+(m[0]*m[10]-m[8]*m[2])*j+(m[4]*m[2]-m[0]*m[6])*k,nz=(m[4]*m[9]-m[8]*m[5])*i+(m[8]*m[1]-m[0]*m[9])*j+(m[0]*m[5]-m[4]*m[1])*k,l=Math.hypot(nx,ny,nz)||1;
  this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],nx/l,ny/l,nz/l,...this.col,this.gloss,this.mat)}
 quad(a,b,c,d,na,nb=na,nc=na,nd=na){this.p(a,na);this.p(b,nb);this.p(c,nc);this.p(a,na);this.p(c,nc);this.p(d,nd)}
 // spin a side profile [[radius,height],...] around the upright axis; corners sharper than about 40 degrees stay crisp
 lathe(pr,seg=24){const sn=[];for(let i=0;i<pr.length-1;i++){const dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy)||1;sn.push([dy/l,-dr/l])}
  const blend=(a,b)=>!b||a[0]*b[0]+a[1]*b[1]<.76?a:[a[0]+b[0],a[1]+b[1]];
  for(let i=0;i<sn.length;i++){const n0=blend(sn[i],sn[i-1]),n1=blend(sn[i],sn[i+1]),[r0,y0]=pr[i],[r1,y1]=pr[i+1];
   for(let k=0;k<seg;k++){const a=k/seg*TAU,b=(k+1)/seg*TAU,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    this.quad([r0*ca,y0,r0*sa],[r1*ca,y1,r1*sa],[r1*cb,y1,r1*sb],[r0*cb,y0,r0*sb],[n0[0]*ca,n0[1],n0[0]*sa],[n1[0]*ca,n1[1],n1[0]*sa],[n1[0]*cb,n1[1],n1[0]*sb],[n0[0]*cb,n0[1],n0[0]*sb])}}return this}
 ball(r=1,seg=14){const p=[];for(let i=0;i<=seg/2;i++){const a=-Math.PI/2+i/(seg/2)*Math.PI;p.push([r*Math.cos(a),r*Math.sin(a)])}return this.lathe(p,seg)}
 rod(r,h,b=.08,seg=20){return this.lathe([[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],seg)}
 ring(R,r,seg=28,s2=10){for(let i=0;i<seg;i++)for(let j=0;j<s2;j++){const f=(a,b)=>{const u=a/seg*TAU,w=b/s2*TAU,n=[Math.cos(w)*Math.cos(u),Math.sin(w),Math.cos(w)*Math.sin(u)];return[[R*Math.cos(u)+r*n[0],r*n[1],R*Math.sin(u)+r*n[2]],n]},a=f(i,j),b=f(i,j+1),c=f(i+1,j+1),d=f(i+1,j);this.quad(a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1])}return this}
 // a flat outline given thickness along z, with softened edges; the faces can have their own colour
 slab(o,d,b=.1,face){const n=o.length,N=o.map((_,i)=>{const p=o[(i+n-1)%n],q=o[(i+1)%n],x=q[1]-p[1],y=p[0]-q[0],l=Math.hypot(x,y)||1;return[x/l,y/l]});
  const area=o.reduce((s,p,i)=>{const q=o[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0);if(area<0)N.forEach(v=>{v[0]*=-1;v[1]*=-1});
  const cx=o.reduce((s,p)=>s+p[0],0)/n,cy=o.reduce((s,p)=>s+p[1],0)/n,h=d/2,keep=[this.col,this.gloss,this.mat];
  for(const s of[-1,1]){const inn=o.map((p,i)=>[p[0]-N[i][0]*b,p[1]-N[i][1]*b,s*h]),out=o.map(p=>[p[0],p[1],s*(h-b)]);
   for(let i=0;i<n;i++){const j=(i+1)%n,a=[...N[i],0],c=[...N[j],0];this.quad(inn[i],inn[j],out[j],out[i],[N[i][0]*.4,N[i][1]*.4,s*.9],[N[j][0]*.4,N[j][1]*.4,s*.9],c,a);
    if(s>0)this.quad(out[i],out[j],[o[j][0],o[j][1],b-h],[o[i][0],o[i][1],b-h],a,c,c,a)}
   if(face)this.paint(...face);for(let i=0;i<n;i++){const j=(i+1)%n,z=[0,0,s];this.p([cx,cy,s*h],z);this.p(inn[i],z);this.p(inn[j],z)}[this.col,this.gloss,this.mat]=keep}return this}
 box(x,y,z,b=.08,r=.12){const p=[],hx=x/2,hy=y/2;r=Math.min(r,hx*.9,hy*.9);b=Math.min(b,hx*.6,hy*.6,z*.4);for(const[sx,sy,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<3;i++){const a=(a0+i/2)*Math.PI/2;p.push([sx*(hx-r)+Math.cos(a)*r,sy*(hy-r)+Math.sin(a)*r])}return this.slab(p,z,b)}
}

/* ---------- drawing ---------- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 g;
uniform mat4 M,V,S;out vec3 w,N,C,L;out vec2 G;out vec4 sh;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;L=p;N=mat3(M)*n;C=c*c;G=g;sh=S*vec4(q.xyz+normalize(N)*.09,1.);gl_Position=V*q;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 w,N,C,L;in vec2 G;in vec4 sh;uniform sampler2DShadow T;uniform vec3 E,D;uniform float glow;out vec4 o;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float band(float x){float k=max(fwidth(x)*1.2,.001),f=abs(fract(x)-.5);return smoothstep(.25-k,.25+k,f);}
void main(){vec3 n=normalize(N),v=normalize(E-w),c=C;int m=int(G.y+.5);float dist=length(E-w);if(m==4){o=vec4(sqrt(c),1.);return;}
 if(m==1){float a=band(w.x/6.),b=band(w.z/6.);float far=smoothstep(60.,170.,dist);float t=mix((a+b)*.5,.5,far);c=mix(vec3(.93,.9,.82),c,t);c*=.96+.06*sin(w.x*9.)*sin(w.z*9.)*(1.-smoothstep(12.,35.,dist));}
 if(m==2){float a=dist<45.?ns(L*7.):.5,b=ns(L*2.3+4.);c*=.82+.3*a;c=mix(c,c*vec3(.72,.52,.34),smoothstep(.45,.85,b)*.55);}
 if(m==3){float a=step(.5,fract(w.x/44.)),b=step(.5,fract(w.z/44.));c*=abs(a-b)>.5?1.:.62;}
 float d=dot(n,D),s=1.;vec3 q=sh.xyz*.5+.5;
 if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&q.z<1.){float e=.7/2048.;s=0.;s+=texture(T,q+vec3(-e,-e,0));s+=texture(T,q+vec3(e,-e,0));s+=texture(T,q+vec3(-e,e,0));s+=texture(T,q+vec3(e,e,0));s*=.25;vec2 r=abs(q.xy-.5)*2.;s=mix(s,1.,smoothstep(.85,1.,max(r.x,r.y)));}
 float li=clamp(d*.85+.15,0.,1.)*mix(.0,1.,s);
 vec3 amb=mix(vec3(.40,.29,.27),vec3(.52,.58,.72),n.y*.5+.5);
 vec3 col=c*(vec3(1.32,1.16,.92)*li+amb*.78);
 vec3 r=normalize(D+v);col+=vec3(1.,.95,.85)*pow(max(dot(n,r),0.),mix(12.,120.,G.x))*G.x*s*1.1;
 col+=c*pow(1.-max(dot(n,v),0.),3.)*.35;
 col+=c*glow;
 col=mix(col,vec3(.93,.72,.5),smoothstep(110.,420.,dist)*.55);
 col=col/(1.+max(col-.75,0.)*.55);o=vec4(sqrt(clamp(col,0.,1.)),1.);}`;
const SV=`#version 300 es
layout(location=0)in vec3 p;uniform mat4 M,S;void main(){gl_Position=S*M*vec4(p,1.);}`,SF=`#version 300 es
precision mediump float;void main(){}`;
class Engine{
 constructor(cv){const gl=this.gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL2');this.cv=cv;this.scale=1;
  const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error('shader: '+gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link: '+gl.getProgramInfoLog(p));const u={};for(const n of['M','V','S','T','E','D','glow'])u[n]=gl.getUniformLocation(p,n);return{p,u}};
  this.main=prog(VS,FS);this.shade=prog(SV,SF);
  this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
  for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const l=Math.hypot(.5,.95,.38);this.sun=[-.5/l,.95/l,.38/l];gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)}
 // corners are put in the same order everywhere, so the graphics chip can skip faces that point away
 order(v){for(let i=0;i<v.length;i+=33){const ax=v[i+11]-v[i],ay=v[i+12]-v[i+1],az=v[i+13]-v[i+2],bx=v[i+22]-v[i],by=v[i+23]-v[i+1],bz=v[i+24]-v[i+2];if((ay*bz-az*by)*(v[i+3]+v[i+14]+v[i+25])+(az*bx-ax*bz)*(v[i+4]+v[i+15]+v[i+26])+(ax*by-ay*bx)*(v[i+5]+v[i+16]+v[i+27])<0)for(let k=0;k<11;k++){const t=v[i+11+k];v[i+11+k]=v[i+22+k];v[i+22+k]=t}}return v}
 mesh(s,live){const gl=this.gl,a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,live||this.order(new Float32Array(s.v)),live?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  [[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)});return{a,b,n:live?0:s.v.length/11}}
 fill(m,data,n){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*11);m.n=n}
 // list: [mesh, matrix, glow, castsShadow]
 draw(list,eye,at,fov,focus){const gl=this.gl,cv=this.cv,w=cv.width,h=cv.height,D=this.sun,f=[Math.round(focus[0]*4)/4,0,Math.round(focus[2]*4)/4];
  const S=M4.mul(M4.ortho(48,1,170),M4.look([f[0]+D[0]*80,D[1]*80,f[2]+D[2]*80],f)),V=M4.mul(M4.persp(fov,w/h,.4,700),M4.look(eye,at));
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.shade.p);gl.uniformMatrix4fv(this.shade.u.S,false,S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  for(const[m,x,,c]of list)if(c&&m.n){gl.uniformMatrix4fv(this.shade.u.M,false,x);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.95,.83,.68,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const u=this.main.u;gl.useProgram(this.main.p);gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.uniform1i(u.T,0);gl.uniformMatrix4fv(u.S,false,S);gl.uniformMatrix4fv(u.V,false,V);gl.uniform3fv(u.E,eye);gl.uniform3fv(u.D,D);
  for(const[m,x,g]of list)if(m.n){gl.uniformMatrix4fv(u.M,false,x);gl.uniform1f(u.glow,g||0);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}}
}
