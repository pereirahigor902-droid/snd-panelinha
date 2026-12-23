// Raio da logo: o raio pintado na arte treme e a energia corre em volta dela.
// Desenha na hora com a placa de vídeo (WebGL). Sem ela, ou em aparelho lento, passa o mesmo raio já gravado (img/snd-raio-laco.webp).
// O botão no canto da arte para e liga o raio.
(()=>{
const art=document.getElementById('art');if(!art)return;
const TR='1jau1vae2da62xa33g9x3x9m4d9b4u905b8q5u8l6e8h6w897e807u7o8a7d8u779c709v6tad6lau6bb95xbo5lc75dcp54d44sdi4edw40eb3meq38f72yfo2pg42dgk21h31thm1ri61win26j32iji2vjx39kb3nkp41l54dln4km74mmq4rna4rnq4go03zo33fo62voe2dor1yp51kpl18q10wqi0lr00drk0as409so09t50itd10te1ktb24t32msv34sr3oso47sn4rsi5bsa5ts56cs46ws27grv7zrk8fr78uqt98qf9nq4a3q2anq5b7q6brq6cbq9cuqedeqidxqjehqif1qeflq8g4q4gnq1h7puhqpni8pnispqjcptjwpwkfq2kzqhlbqzlirilqs1lvsllyt5lytpm0u8m4usm6vcm8vwmbwfmewzmhxjmkxzmuxunbxhnqx8o8x2orwpp5w5pavmpdv2phuipjtypjtepksupmsbpqrtpyrhqerdqxrdrhrds1reslrjt4rutls4u2sculshv4sjvoskw8skwrshxbs8xtrsy6r9yaqqy6q8xxprxnp9xfopxbo5x9nmx5n3wymlwpm2wlliwokywpkewpjuwpjawpiqwpi6wphnwph3wrgjwwg1x4fjxcezxgegxhdwxhdcxhcsxhc8xhboxhb4xhakxja0xn9hxq8xxr8dxr7txr79xo6wxa6uwq6uw66uvm6uv26uui6uty6ute6usu6usa6srq6kr867qt5sqg5aq74rq149pu3rpk3bp82xou2jog23o51nnv24nj2mnc35n63pn147mu4omj54m85llx5nle5jku5gkb5fjr5ej75ain4zi74khu45hg3wgz3pgg3jfx3cfe35ev30ec2xds2ud82ncq2ec822bs1qbc'; // o caminho do raio na arte de 1280 x 1280: dois caracteres por número
const VOLTA=4.6,FX=92; // segundos para dar a volta; largura da faixa de luz para cada lado
const VS=`
attribute vec4 a,b;uniform float T,L;
varying vec2 u,n;varying vec4 f,e,q;varying float c;
float h(float x,float y){vec2 p=fract(vec2(x,y)*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.y);}
// zigue-zague: cada ponto pula de lugar com o tempo e uma linha liga um no outro; m fecha a volta sem emenda
float z(float s,float k,float y,float m){float w=floor(m/k+.5),x=s/m*w,i=floor(x),r=floor(y),g=smoothstep(.1,.9,y-r),A=mod(i,w),B=mod(i+1.,w);
 return mix(mix(h(A,r),h(A,r+1.),g),mix(h(B,r),h(B,r+1.),g),x-i)*2.-1.;}
// três cargas correm em volta: frente forte e cauda que apaga
float E(float s){float x=3.*(T/${VOLTA.toFixed(2)}-s/L),p=fract(x),k=floor(x);return (exp(-p*3.4)+smoothstep(.9,1.,p)*.9)*(.62+.38*h(mod(k,997.),5.));}
void main(){vec2 P=a.xy;float s=a.z,d=a.w,k=b.z,r=b.w;u=P/1280.;gl_Position=vec4(u.x*2.-1.,1.-u.y*2.,0.,1.);
 n=b.xy;q=vec4(d,k,r,s);f=vec4(0.);e=vec4(0.);c=0.;
 if(k<.5){
  float E0=E(s);
  f.x=z(s,118.,T*2.3,L)*8.+z(s,44.,T*5.,L)*5.+z(s,16.,T*8.,L)*2.4;
  f.y=z(s,150.,T*1.7+9.,L)*17.+z(s,52.,T*4.+3.,L)*10.+z(s,19.,T*9.+5.,L)*4.;
  f.z=z(s,90.,T*3.+21.,L)*26.+z(s,31.,T*7.+13.,L)*12.+z(s,13.,T*12.+2.,L)*4.;
  f.w=z(s,48.,T*6.+31.,L)*4.+z(s,18.,T*10.+17.,L)*2.4;
  e=vec4(E0,smoothstep(.0,.55,z(s-T*420.,240.,T*2.,L)),smoothstep(.25,.7,z(s-T*900.,170.,T*5.,L))*(.35+E0),z(s,260.,T*7.+40.,L));
  c=T*1.5+z(s,330.,4.,L)*1.5;
 }else if(k<1.5){ // galhos: saem do contorno quando uma carga passa
  float S=b.w,v=fract(3.*(T/${VOLTA.toFixed(2)}-S/L)),o=floor(3.*(T/${VOLTA.toFixed(2)}-S/L));
  float on=step(.34,h(mod(o,997.),S))*(1.-smoothstep(.10,.30,v))*(.65+.35*step(.4,h(floor(T*22.),S)));
  float w=s*120.;f.x=(z(w,36.,T*8.+S,4000.)*11.+z(w,13.,T*13.+S*2.,4000.)*4.5)*smoothstep(0.,24.,w);
  e.x=on;c=s;
 }else f.x=E(L*.4877),f.y=E(L*.9068),e=vec4(z(0.,40.,T*9.,4000.),z(200.,40.,T*7.,4000.),z(400.,40.,T*11.,4000.),z(600.,40.,T*8.,4000.));
}`;
const FS=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D A,M;uniform float Q,T,L,X;
varying vec2 u,n;varying vec4 f,e,q;varying float c;
float h(float x,float y){vec2 p=fract(vec2(x,y)*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.y);}
float v(vec2 p,float m){vec2 i=floor(p),k=p-i;k*=k*(3.-2.*k);float a=mod(i.x,m),b=mod(i.x+1.,m);return mix(mix(h(a,i.y),h(b,i.y),k.x),mix(h(a,i.y+1.),h(b,i.y+1.),k.x),k.y);}
float veio(float s,float d){float a=floor(L/74.+.5),b=floor(L/31.+.5);float y=v(vec2((s/L-T*.115)*a,d/15.+T*1.3),a)*.64+v(vec2((s/L-T*.17)*b,d/7.-T*2.1),b)*.36;return 1.-abs(2.*y-1.);}
// do azul fundo ao branco, conforme o veio e a carga
vec3 cor(float y,float k){return mix(mix(vec3(.17,.54,.88),vec3(.50,.87,1.),smoothstep(.12,.62,y)),vec3(1.1),clamp(k,0.,1.));}
vec3 fio(float x,float w,float g){w=max(w,X*1.25);return vec3(smoothstep(w,w*.25,x))+vec3(.50,.90,1.)*exp(-x/g)*.8+vec3(.05,.44,.88)*exp(-x/(g*3.6))*.42;}
// uma cópia do raio pintado, escorregando pelo contorno; fora do raio, a arte fica como é
vec3 pega(float g,float o,vec3 z0,float m){vec2 p=u+(vec2(-n.y,n.x)*((g-.5)*46.+(h(o,1.)-.5)*34.)+n*(f.w+(h(o,2.)-.5)*7.))*m/1280.;return mix(z0,texture2D(A,p).rgb,texture2D(M,p).r);}
void main(){vec3 l=vec3(0.),b=vec3(0.);float ab=0.;
 if(q.y<.5){float d=q.x,E=e.x,o=smoothstep(1.,.62,abs(q.z));
  if(Q<.5){float m=texture2D(M,u).r;if(m<.004)discard;vec3 z0=texture2D(A,u).rgb;float g=fract(c),w=smoothstep(.3,.7,1.-abs(2.*g-1.));
   vec3 r=mix(pega(fract(c+.5),floor(c+.5),z0,m),pega(g,floor(c),z0,m),w);
   float y=veio(q.w,d);r*=cor(y,E*.9+e.w*.12+smoothstep(.70,.95,y)*.9);
   b=mix(z0,r,m);ab=smoothstep(.004,.05,m)*smoothstep(1.,.8,abs(q.z));
  }else{
   l=fio(abs(d-f.x),2.8,6.)*(.25+E)+fio(abs(d-f.y),1.8,4.2)*e.y*(.45+.5*E)+fio(abs(d-f.z),1.4,3.)*e.z*.8;
   l+=vec3(.05,.42,.86)*exp(-abs(d)/32.)*E*.6;l*=o;}
 }else if(q.y<1.5){if(e.x<.01)discard;float x=abs(q.x-f.x);l=fio(x,2.3*(1.-c*.6),4.4)*e.x*pow(1.-c,.6)*smoothstep(26.,17.,abs(q.x));}
 else{ // quadro inteiro: os clarões largos e as faíscas das letras, que apagam no azul e acendem no branco
  vec2 k=step(vec2(.52,.6),u);float w=smoothstep(-.1,.6,mix(mix(e.x,e.y,k.x),mix(e.z,e.w,k.x),k.y));
  if(Q<.5){vec3 g=texture2D(M,u).rgb;ab=max(g.b,g.g);if(ab<.01)discard;
   float y=v(u*vec2(34.,58.)+vec2(-T*3.2,T*1.5),4096.);b=texture2D(A,u).rgb*(g.g>g.b?cor(.42,w):cor(y,(u.x<.5?f.y:f.x)*1.1+smoothstep(.62,.95,y)*.6));
  }else{vec2 o=vec2(9.,0.)/1280.;float g=texture2D(M,u+o.xy).g+texture2D(M,u-o.xy).g+texture2D(M,u+o.yx).g+texture2D(M,u-o.yx).g;g*=w*.25;if(g<.01)discard;l=vec3(.22,.68,1.)*g*.7;}}
 l=min(l,1.);float al=max(l.r,max(l.g,l.b));gl_FragColor=vec4(l+b*ab*(1.-al),al+ab*(1.-al));}`;
let g,cv,N=[],uT,uQ,uX,rq=0,vis=true,ult=0,on=true,teto=1024,passo=31,md=33,ini=0;
// quanto a faixa pode abrir para um lado sem encostar no resto do contorno: nas pontas ela afina
function folga(p,l){const n=p.length,w=p.map((c,i)=>{const a=p[(i-3+n)%n],b=p[(i+3)%n],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[1]-a[1])/m*l,y=-(b[0]-a[0])/m*l;let f=FX;
  for(let j=3;j<n-2;j++){const o=p[(i+j)%n],u=o[0]-c[0],v=o[1]-c[1],k=u*x+v*y;if(k>0)f=Math.min(f,(u*u+v*v)/(2*k)*.92)}return f});
 const e=(a,f)=>a.map((_,i)=>{const s=[];for(let j=-6;j<=6;j++)s.push(a[(i+j+n)%n]);return f(s)});return e(e(w,s=>Math.min(...s)),s=>s.reduce((x,y)=>x+y)/13)}
function fita(p,fecha,k,r,w,v){const n=p.length,i0=v.length/8;let s=0;
 for(let i=0;i<=(fecha?n:n-1);i++){const c=p[i%n],a=fecha?p[(i-3+n)%n]:p[Math.max(0,i-1)],b=fecha?p[(i+3)%n]:p[Math.min(n-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const m=Math.hypot(x,y)||1;x/=m;y/=m;
  for(const d of[-1,1]){const l=d*(fecha?w[d<0?0:1][i%n]:w);v.push(c[0]+y*l,c[1]-x*l,fecha?s:i/(n-1),l,y,-x,k,fecha?d:r)}
  const z=p[(i+1)%n];if(fecha||i<n-1)s+=Math.hypot(z[0]-c[0],z[1]-c[1])}
 N.push([i0,v.length/8-i0]);return s}
function monta(){const o=[],c=[],p=[],v=[];for(let i=0;i<TR.length;i+=4)o.push([parseInt(TR.substr(i,2),36),parseInt(TR.substr(i+2,2),36)]);
 const n=o.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)c.push([0,1].map(k=>cr(o[(i-1+n)%n][k],o[i][k],o[(i+1)%n][k],o[(i+2)%n][k],j/3)));
 for(let i=0,m=c.length;i<m;i++){let x=0,y=0,s=0;for(let j=-7;j<=7;j++){const w=Math.exp(-j*j/18),q=c[(i+j+m)%m];x+=q[0]*w;y+=q[1]*w;s+=w}p.push([x/s,y/s])}
 N=[];v.push(0,0,0,0,0,0,2,0,0,1280,0,0,0,0,2,0,1280,0,0,0,0,0,2,0,1280,1280,0,0,0,0,2,0);N.push([0,4]);
 const L=fita(p,true,0,0,[folga(p,-1),folga(p,1)],v);let s=0;
 // galhos em volta, sempre para fora da logo
 for(let i=0,j=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<(j+.5)*L/22)continue;const q=(j*.618)%1;j++;
  const z0=p[(i+5)%p.length],e=p[(i-5+p.length)%p.length],w=Math.atan2(-(z0[0]-e[0]),z0[1]-e[1])+(q<.5?-1:1)*(.35+q*.5),z=70+((q*7)%1)*95,g=[];
  for(let k=0;k<=8;k++){const r=k/8*z,y=w+(q-.5)*k*.09;g.push([a[0]+Math.cos(y)*r,a[1]+Math.sin(y)*r])}
  const f=g[8];if(f[0]>0&&f[1]>0&&f[0]<1280&&f[1]<1280)fita(g,false,1,s,26,v)}
 return{v:new Float32Array(v),L}}
function liga(){const o={alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true};const abre=()=>cv.getContext('webgl2',o)||cv.getContext('webgl',o);g=abre();
 if(!g){o.failIfMajorPerformanceCaveat=false;teto=384;passo=62;g=abre()} // navegador sem aceleração: menor e com menos quadros
 if(!g)return false;
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x)||'shader');return x};
 const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw new Error('link');g.useProgram(P);
 const{v,L}=monta();g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);
 ['a','b'].forEach((k,i)=>{const l=g.getAttribLocation(P,k);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,32,i*16)});
  [[art,'A'],[mk,'M']].forEach(([im,k],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.uniform1i(g.getUniformLocation(P,k),i)});
 uT=g.getUniformLocation(P,'T');uQ=g.getUniformLocation(P,'Q');uX=g.getUniformLocation(P,'X');g.uniform1f(g.getUniformLocation(P,'L'),L);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.clearColor(0,0,0,0);mede();return true}
function mede(){if(!g)return;const s=Math.max(384,Math.min(teto,Math.round(Math.max(cv.clientWidth,cv.clientHeight)*Math.max(1.5,Math.min(devicePixelRatio||1,2))/32)*32));if(cv.width!==s){cv.width=cv.height=s;g.viewport(0,0,s,s)}g.uniform1f(uX,1280/s)}
function quadro(t){if(!g)return;rq=requestAnimationFrame(quadro);const d=t-ult;if(d<passo)return;ult=t;if(d<900&&t-ini>3e3){md+=(d-md)*.03;if(md>passo*2.6){md=33;if(teto>512){teto=512;mede()}else return grava()}}
 g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(uT,t/1e3%(VOLTA*120));g.uniform1f(uQ,0);g.drawArrays(g.TRIANGLE_STRIP,...N[0]);g.drawArrays(g.TRIANGLE_STRIP,...N[1]);g.uniform1f(uQ,1);for(const x of N)g.drawArrays(g.TRIANGLE_STRIP,...x)}
const mk=new Image();
cv=document.createElement('canvas');cv.id='raio';cv.setAttribute('aria-hidden','true');
// só gasta placa de vídeo com a logo na tela, a aba aberta e o raio ligado; com "reduzir movimento" no aparelho, começa parado
on=!matchMedia('(prefers-reduced-motion:reduce)').matches;try{const s=localStorage.getItem('claims-raio');if(s)on=s==='1'}catch{}
const bt=document.createElement('button');bt.id='rb';bt.type='button';
function vai(){cancelAnimationFrame(rq);rq=0;ini=performance.now();cv.hidden=!on;if(on&&cv.dataset.src&&!cv.src)cv.src=cv.dataset.src;bt.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on?'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z':'M8 5l11 7-11 7z'}"/></svg>`;bt.title=on?'Parar o raio':'Ligar o raio';bt.setAttribute('aria-label',bt.title);if(g&&on&&vis)rq=requestAnimationFrame(quadro)}
bt.onclick=()=>{on=!on;try{localStorage.setItem('claims-raio',on?'1':'0')}catch{}vai()};
function grava(){cancelAnimationFrame(rq);g=null;if(!art.naturalWidth)return;const i=new Image();i.id='raio';i.alt='';i.setAttribute('aria-hidden','true');i.dataset.src='img/snd-raio-laco.webp';i.onerror=()=>{i.remove();bt.remove()};if(!bt.isConnected)art.after(bt);cv.remove();art.after(i);cv=i;vai()}
mk.src='img/snd-raio.webp';
Promise.all([art.decode(),mk.decode()]).then(()=>{art.after(cv,bt);if(!liga())return grava();
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(rq);g=null;e.target.hidden=true});
 cv.addEventListener('webglcontextrestored',e=>{if(e.target===cv)try{liga();vai()}catch{grava()}});
 new ResizeObserver(mede).observe(cv);new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;vai()}).observe(art);vai()
}).catch(grava);
})();
