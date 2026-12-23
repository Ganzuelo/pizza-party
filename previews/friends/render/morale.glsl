#define CENTER vec3(.12,1.70,0.)
#define SPAN 3.95
float fur(vec3 p){p.x+=.03*sin(p.y*9.);return (noise(p*vec3(30,8,30))-.5)*.022+(noise(p*vec3(75,17,75)+3.)-.5)*.012;}
const vec3 EY=vec3(.2,2.17,.44);
vec3 hatp(vec3 p){p-=vec3(0.,2.42,.0);p.xy=R(-.10)*p.xy;p.yz=R(.10)*p.yz;return p;}
float hat(vec3 p,out float sp){float y=p.y,rad=.36*(1.-y/.98);float l=length(p.xz);
 float c=max((l-rad)*.93,-y)-.012;c=max(c,y-.96);sp=1e3;
 for(int i=0;i<3;i++){float h=.13+.23*float(i),n=9.-2.*float(i);float a=atan(p.z,p.x),s=6.28318/n;a=mod(a+s*.5+float(i)*.35,s)-s*.5;
  vec3 q=vec3(l*cos(a),y-h,l*sin(a));q.x-=.36*(1.-h/.98)-.02;q.xy=R(.25)*q.xy;float len=.21-.025*float(i);
  float k=max((length(q.yz)-.062*(1.-q.x/len))*.94,-q.x);sp=min(sp,k-.004);}
 vec3 q=p-vec3(0,.86,0);sp=min(sp,max((length(q.xz)-.075*(1.-q.y/.3))*.96,-q.y)-.004);
 return c;}
vec2 map(vec3 p){
 vec2 r=vec2(1e3,0);vec3 q=mx(p);
 // shoes and trousers
 vec3 s=q-vec3(.33,.13,.13);float sh=smax(ell(s,vec3(.21,.17,.36)),-(p.y-.06),.03);U(r,sh,6.);
 U(r,smax(ell(s,vec3(.222,.2,.372)),abs(p.y-.045)-.028,.02),7.);
 float leg=smin(cap(q,vec3(.31,.27,0),vec3(.27,.75,0),.185,.27),ell(p-vec3(0,.78,0),vec3(.52,.32,.44)),.15);U(r,leg+.006*sin(p.y*34.)*smoothstep(.5,.25,p.y),8.);
 float t=smin(ell(p-vec3(0,1.02,.02),vec3(.64,.56,.53)),ell(p-vec3(0,1.38,0),vec3(.5,.3,.36)),.2);
 suit(r,p,t,1.52);
 // lanyard shell
 if(t<.2){float ln=min(seg(p.xy,vec2(-.27,1.56),vec2(.27,.98)),seg(p.xy,vec2(.33,1.5),vec2(.27,.98)))-.021;U(r,smax(smax(t-.062,ln,.012),-p.z,.02),9.);
  vec3 b=p-vec3(.29,.86,.56);b.xz=R(-.42)*b.xz;b.yz=R(.1)*b.yz;U(r,box(b,vec3(.115,.135,.02),.02),10.);}
 // collar
 vec3 cq=q-vec3(.13,1.55,.36);cq.xy=R(.65)*cq.xy;U(r,box(cq,vec3(.13,.055,.03),.02),2.);
 // tail
 if(p.z<0.){float ta=smin(cap(p,vec3(.05,.66,-.35),vec3(.35,.68,-1.05),.1,.2),cap(p,vec3(.35,.68,-1.05),vec3(.42,1.18,-1.42),.21,.04),.15);U(r,ta+fur(p.yxz)*1.8,11.);}
 // head
 float hd=length(p-vec3(0,2.,.1))-1.;
 if(hd>.3)U(r,hd,11.);else{
 float f=fur(p);
 float h=ell(p-vec3(0,2.05,.05),vec3(.57,.5,.5));
 h=smin(h,ell(q-vec3(.3,1.83,.18),vec3(.31,.25,.3)),.16);
 h=smin(h,ell(p-vec3(0,1.67,.02),vec3(.4,.24,.33)),.14);
 for(int i=0;i<3;i++){float a=float(i);h=smin(h,cap(q,vec3(.42,1.78-.1*a,.02),vec3(.64-.09*a,1.62-.11*a,.08),.12,.015),.09);}
 h=smin(h,cap(p,vec3(.05,2.42,.3),vec3(-.08,2.43,.55),.11,.02),.08);h=smin(h,cap(p,vec3(-.05,2.42,.3),vec3(.14,2.44,.53),.1,.015),.06);
 U(r,h+f,11.);
 float mz=ell(p-vec3(0,1.82,.46),vec3(.42,.27,.37));mz=smin(mz,ell(q-vec3(.17,1.9,.62),vec3(.18,.13,.2)),.08);U(r,mz+f*.22,12.);
 U(r,ell(p-vec3(0,2.02,.83),vec3(.125,.09,.09)),13.);
 vec3 e=q-EY;float ey=length(e/vec3(1,1.15,1))-.172;U(r,ey,14.);
 float li=max(length(e/vec3(1,1.12,1))-.19,-(e.y-.0+.55*e.z)-.0);li=max(li,-(e.y*-.9-.05+e.z*.3));
 vec3 lq=e;float lo=smax(length(lq/vec3(1,1.1,1))-.192,lq.y+.115+.15*lq.z,.02);U(r,lo,15.);
 float br=cap(q,vec3(.11,2.385,.575),vec3(.36,2.40,.47),.05,.03);U(r,br+f*.5,16.);
 vec3 er=q-vec3(.60,1.88,-.02);er.xy=R(-.22)*er.xy;er.xz=R(.25)*er.xz;float ea=smin(ell(q-vec3(.70,1.80,.08),vec3(.10,.33,.22)),cap(q,vec3(.44,2.30,.04),vec3(.68,2.08,.06),.10,.12),.16);ea=smin(ea,cap(q,vec3(.71,1.62,.10),vec3(.74,1.42,.17),.12,.03),.1);U(r,ea+f*1.2,17.);
 }
 // hat
 float hb=length(p-vec3(0,2.9,0))-.85;if(hb>.25)U(r,hb,18.);else{float sp;vec3 hp=hatp(p);float hh=hat(hp,sp);U(r,hh,18.);U(r,sp,19.);
  float a=atan(hp.z,hp.x);float br=length(vec2(length(hp.xz)-.37,hp.y))-.05-.014*sin(a*22.);U(r,br*.8,20.);}
 // near arm + box
 float ar=smin(cap(p,vec3(.52,1.36,0),vec3(.93,1.0,.12),.2,.165),cap(p,vec3(.93,1.0,.12),vec3(1.12,1.27,.32),.165,.14),.08);U(r,ar,1.);
 U(r,cap(p,vec3(1.11,1.26,.31),vec3(1.14,1.31,.34),.15,.15),2.);
 float pw=ell(p-vec3(1.17,1.45,.38),vec3(.18,.12,.18));for(int i=0;i<4;i++){float a=-.9+.6*float(i);pw=smin(pw,length(p-vec3(1.17+.17*sin(a),1.485,.40+.17*cos(a)))-.068,.045);}U(r,pw+fur(p)*.5,11.);
 vec3 b=p-vec3(1.19,1.65,.40);b.xz=R(-.25)*b.xz;b.xy=R(.06)*b.xy;
 float bx=box(b,vec3(.47,.085,.47),.02);bx=max(bx,-(box(b-vec3(0,.015,0),vec3(.5,.006,.5),.001)));bx=max(bx,-.0+bx);U(r,bx,21.);U(r,box(b,vec3(.455,.075,.455),.02),22.);
 // far arm thumbs up
 float al=smin(cap(p,vec3(-.52,1.36,.02),vec3(-.84,1.04,.38),.2,.165),cap(p,vec3(-.84,1.04,.38),vec3(-.72,1.2,.78),.165,.14),.08);U(r,al,1.);
 U(r,cap(p,vec3(-.72,1.2,.76),vec3(-.715,1.215,.82),.15,.15),2.);
 vec3 th=p-vec3(-.70,1.27,.98);float pl=ell(th,vec3(.16,.16,.17));for(int i=0;i<3;i++)pl=smin(pl,cap(th,vec3(.02,.075-.085*float(i),.13),vec3(.13,.075-.085*float(i),.10),.058,.055),.022);
 pl=smin(pl,cap(th,vec3(-.02,.1,.02),vec3(-.03,.34,.05),.075,.066),.06);U(r,pl+fur(p)*.45,11.);
 return r;}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);
 if(i==1)return M(vec3(.035,.034,.045),.25,.22,0.);if(i==2)return M(vec3(.86,.85,.84),.1,.1,0.);
 if(i==3)return M(vec3(.055,.052,.066),.35,.3,0.);if(i==4)return M(vec3(.022,.022,.03),.5,.5,0.);if(i==5)return M(vec3(.05),.8,.8,0.);
 if(i==6)return M(vec3(.018),.85,.9,0.);if(i==7)return M(vec3(.03),.2,.2,0.);if(i==8)return M(vec3(.032,.031,.042),.2,.18,0.);
 if(i==9)return M(vec3(.02,.16,.62),.4,.4,0.);
 if(i==10){vec3 b=p-vec3(.29,.86,.56);b.xz=R(-.42)*b.xz;vec2 u=b.xy/.115;vec3 c=vec3(.02,.16,.62);
  if(max(abs(u.x),abs(u.y)*.86)<.84)c=vec3(.9);float d=length(u);if(d<.66)c=vec3(1.,.62,.03);
  if(length(vec2(abs(u.x)-.22,u.y-.17))<.095||(abs(d-.4)<.055&&u.y<-.08))c=vec3(.05);return M(c,.6,.4,0.);}
 float s=noise(p*vec3(38,9,38))*.6+noise(p*vec3(90,20,90))*.4;
 if(i==11){vec3 c=mix(vec3(.50,.20,.03),vec3(.80,.42,.10),s);c=mix(c,vec3(.86,.54,.22),smoothstep(1.75,1.5,p.y)*step(1.4,p.y)*.6);return M(c,.05,.12,0.);}
 if(i==17)return M(mix(vec3(.20,.055,.01),vec3(.46,.16,.03),s),.05,.12,0.);if(i==16)return M(vec3(.24,.085,.02),.05,.1,0.);
 if(i==15)return M(vec3(.66,.33,.09),.1,.1,0.);
 if(i==12){vec3 c=mix(vec3(.80,.52,.25),vec3(.90,.68,.42),s);float x=abs(p.x);
  float lo=1.60+1.1*x*x,up=1.795+.75*x*x;float g=max(max(lo-p.y,p.y-up),x-.375);
  if(p.z>.4){if(g<.022)c=vec3(.10,.022,.02);if(g<0.){c=vec3(.93,.91,.85);float cell=abs(fract(p.x/.082+.5)-.5)*.082;if(cell<.0045||abs(p.y-(lo+up)*.5)<.006)c=vec3(.32,.2,.17);}
  if(x<.007&&p.y>up&&p.y<1.95)c=vec3(.2,.07,.03);
  if(g>.03)for(int k=0;k<3;k++){vec2 d=vec2(x-.17-.07*float(k),p.y-1.95+.04*mod(float(k),2.));if(length(d)<.012)c=vec3(.3,.13,.04);}}
  return M(c,g<0.?.8:.08,g<0.?.5:.1,0.);}
 if(i==13)return M(vec3(.03,.02,.022),.8,.8,0.);
 if(i==14){vec3 e=normalize((mx(p)-EY)*vec3(1,.9,1));if(p.x<0.)e.x=-e.x;vec3 g=normalize(vec3(-.18,.03,1.));float a=acos(clamp(dot(e,g),-1.,1.));
  vec3 c=vec3(.95,.94,.92);if(a<.50)c=vec3(.10,.035,.012);if(a<.46)c=mix(vec3(.62,.26,.05),vec3(.25,.085,.02),smoothstep(-.3,.4,e.y));if(a<.24)c=vec3(.008);
  if(acos(clamp(dot(e,normalize(vec3(-.36,.24,.93))),-1.,1.))<.13)c=vec3(3.);return M(c,.95,.6,0.);}
 if(i==18){vec3 h=hatp(p);float a=atan(h.z,h.x);vec3 c=vec3(.85,.02,.33);if(fract(h.y*3.2+a*.32)<.42)c=vec3(.42,.03,.55);return M(c,.7,.8,.28);}
 if(i==19)return M(vec3(1.,.62,.12),.8,1.,.55);if(i==20)return M(vec3(1.,.55,.08),.5,.6,.2);
 if(i==21){vec3 b=p-vec3(1.19,1.65,.40);b.xz=R(-.25)*b.xz;b.xy=R(.06)*b.xy;vec3 c=vec3(.60,.35,.15)*(.96+.08*noise(p*90.));
  if(n.y>.7){vec2 u=b.xz;float d=max(abs(u.x)-(u.y+.27)*.55,u.y-.2);if(d<.0)c=vec3(.75,.06,.035);if(d<0.&&u.y>.13)c=vec3(.95,.5,.12);
   if(min(length(u-vec2(.09,.05)),min(length(u-vec2(-.09,.0)),length(u-vec2(.01,-.09))))<.04)c=vec3(.95,.6,.2);}
  else if(b.y<-.0&&b.y>-.055&&abs(b.x)<.3&&abs(b.z)<.3)c=vec3(.72,.06,.035);
  return M(c,.1,.12,0.);}
 return M(vec3(.12,.05,.02),.1,.1,0.);}
