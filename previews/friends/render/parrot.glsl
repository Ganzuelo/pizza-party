#define CENTER vec3(.16,1.48,0.)
#define SPAN 3.55
const vec3 EY=vec3(.235,2.13,.36);
vec3 note1(vec3 p){p-=vec3(-.80,1.70,.86);p.xz=R(-.62)*p.xz;p.xy=R(.12)*p.xy;return p;}
float feather(vec3 p,vec3 a,vec3 b,float w){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-w*(.35+.65*sin(3.0*min(h*1.02,1.)));}
float ruff(vec3 p){float a=atan(p.x,p.z);float row=p.y*8.5;float k=floor(row);float u=fract(a*3.2+.5*mod(k,2.))-.5;float v=fract(row);return .012*smoothstep(.12,-.1,length(vec2(u,(v-.55)*.8))-.42);}
vec2 map(vec3 p){
 vec2 r=vec2(1e3,0);vec3 q=mx(p);
 // feet, claws, legs
 vec3 fp=q-vec3(.29,.085,.05);fp.xz=R(.12)*fp.xz;float ft=length(fp*vec3(1,1.2,1))-.1;
 for(int i=0;i<3;i++){float a=(float(i)-1.)*.52;vec3 d=vec3(sin(a),0,cos(a));ft=smin(ft,cap(fp,vec3(0),d*.34-vec3(0,.012,0),.075,.082),.05);U(r,cap(fp,d*.40+vec3(0,.02,0),d*.53-vec3(0,.05,0),.045,.012),2.+4.);}
 ft=smin(ft,cap(fp,vec3(0),vec3(0,-.01,-.24),.07,.06),.05);
 float lg=cap(q,vec3(.29,.1,.04),vec3(.25,.55,0),.075,.085)+.006*sin(p.y*62.);U(r,smin(ft,lg,.06),7.);
 U(r,cap(q,vec3(.25,.42,0),vec3(.22,.62,0),.155,.24),8.);
 // body
 float t=smin(ell(p-vec3(0,.98,0),vec3(.52,.54,.46)),ell(p-vec3(0,1.36,0),vec3(.44,.3,.33)),.2);suit(r,p,t,1.5);
 vec3 cq=q-vec3(.12,1.53,.33);cq.xy=R(.65)*cq.xy;U(r,box(cq,vec3(.12,.055,.03),.02),2.);
 // long tail feathers
 if(p.z<0.||p.y<1.){vec3 k=p;k.x*=1.;U(r,feather(k,vec3(0,.72,-.3),vec3(.42,.16,-1.55),.15),11.);U(r,feather(k,vec3(.14,.7,-.3),vec3(.72,.36,-1.35),.13),12.);U(r,feather(k,vec3(-.14,.7,-.3),vec3(.12,.30,-1.45),.13),12.);U(r,feather(k,vec3(.1,.78,-.3),vec3(.55,.58,-1.25),.12),13.);}
 // head
 float hd=length(p-vec3(0,2.05,.1))-1.15;if(hd>.3)U(r,hd,11.);else{
 float h=ell(p-vec3(0,2.03,.02),vec3(.49,.50,.47));h=smin(h,ell(p-vec3(0,1.66,.0),vec3(.40,.26,.34)),.2);h=smin(h,ell(q-vec3(.24,1.88,.2),vec3(.24,.24,.24)),.12);
 U(r,h-ruff(p),10.);
 for(int i=0;i<5;i++){float a=float(i);vec3 b=vec3((mod(a,2.)-.5)*.10,2.44-.045*a,.22-.13*a);vec3 e=b+vec3((mod(a,2.)-.5)*.1,.44-.085*a,-.46-.05*a);vec3 c1=mix(b,e,.42)+vec3(0,.10,.03);
  vec3 sc=vec3(1.5,1,1);float f=smin(cap(p*sc,b*sc,c1*sc,.05,.092),cap(p*sc,c1*sc,e*sc,.092,.012),.09)*.66;U(r,f,i==1||i==3?14.:11.);}
 // hooked beak, open mid sentence
 vec3 bp=p;bp.x*=.92;float bk=cap(bp,vec3(0,1.99,.38),vec3(0,1.95,.62),.215,.18);bk=smin(bk,cap(bp,vec3(0,1.95,.62),vec3(0,1.79,.83),.18,.105),.09);bk=smin(bk,cap(bp,vec3(0,1.79,.83),vec3(0,1.58,.85),.105,.012),.07);
 float cut=(p.y-1.80)+.35*(p.z-.45);bk=smax(bk,-smax(cut,p.z-.80,.05),.03);U(r,bk,15.);
 float lb=smin(cap(p,vec3(0,1.70,.32),vec3(0,1.60,.58),.18,.13),cap(p,vec3(0,1.60,.58),vec3(0,1.62,.69),.13,.055),.06);lb=smax(lb,(p.y-1.665)-.12*(p.z-.5),.03);U(r,lb,15.);
 U(r,ell(p-vec3(0,1.70,.50),vec3(.095,.065,.22)),16.);U(r,ell(p-vec3(0,1.78,.36),vec3(.17,.14,.12)),17.);
 U(r,length(q-vec3(.10,2.10,.625))-.022,6.);
 // eyes, smug lids
 vec3 e=q-EY;float ey=length(e)-.172;U(r,ey,18.);
 float up=smax(length(e)-.198,-(e.y-.035-.13*e.x),.02);U(r,up,19.);float lo=smax(length(e)-.19,e.y+.095,.02);U(r,lo,19.);
 vec3 br=q;float ra=p.x>0.?.07:0.;U(r,cap(br,vec3(.09,2.285+ra*.5,.565),vec3(.42,2.36+ra*1.6,.36),.052,.022),20.);
 // headset
 vec3 hp=p-vec3(0,2.03,-.03);float hb=length(vec2(length(hp.xy*vec2(1,.95))-.535,hp.z*.8))-.032;hb=smax(hb,-hp.y,.02);U(r,hb,21.);
 vec3 ec=q-vec3(.50,1.99,-.02);float cu=smax(length(ec.yz)-.155,abs(ec.x)-.06,.05);U(r,cu,22.);U(r,smax(length(ec.yz)-.10,abs(ec.x-.05)-.03,.03),21.);
 float bm=min(cap(p,vec3(.55,1.94,.05),vec3(.50,1.60,.48),.021,.021),cap(p,vec3(.50,1.60,.48),vec3(.27,1.50,.80),.021,.021));U(r,bm,21.);U(r,ell(p-vec3(.25,1.495,.83),vec3(.075,.06,.06)),22.);
 }
 // near wing: thumb to chest
 float ar=smin(cap(p,vec3(.45,1.34,0),vec3(.84,1.0,.16),.18,.155),cap(p,vec3(.84,1.0,.16),vec3(.60,1.0,.60),.155,.135),.08);U(r,ar,1.);
 U(r,cap(p,vec3(.60,1.0,.59),vec3(.565,1.0,.65),.147,.147),2.);
 vec3 hn=p-vec3(.44,1.03,.78);float pl=ell(hn,vec3(.16,.14,.13));for(int i=0;i<3;i++){float a=float(i);pl=smin(pl,cap(hn,vec3(.0,.055-.075*a,.07),vec3(-.17+.02*a,.05-.085*a,.075),.056,.042),.025);}U(r,pl,10.);
 U(r,cap(hn,vec3(-.02,.09,.0),vec3(-.17,.25,-.10),.066,.045),13.);
 for(int i=0;i<3;i++){float a=float(i);U(r,feather(p,vec3(.80,.96-.03*a,.12+.13*a),vec3(.95-.05*a,.60+.05*a,.02+.14*a),.075),i==1?13.:12.);}
 // far wing holding the borrowed idea
 float al=smin(cap(p,vec3(-.45,1.34,.02),vec3(-.82,1.02,.36),.18,.155),cap(p,vec3(-.82,1.02,.36),vec3(-.80,1.22,.70),.155,.135),.08);U(r,al,1.);U(r,cap(p,vec3(-.80,1.22,.69),vec3(-.80,1.26,.735),.147,.147),2.);
 vec3 hf=p-vec3(-.80,1.40,.84);float pf=ell(hf,vec3(.15,.14,.13));U(r,pf,10.);U(r,cap(hf,vec3(.05,.02,.09),vec3(.02,.20,.13),.052,.042),13.);U(r,cap(hf,vec3(-.09,.02,.05),vec3(-.12,.17,.10),.05,.04),12.);
 vec3 nt=note1(p);nt.z+=.10*(nt.y+.2)*(nt.y+.2);U(r,box(nt,vec3(.25,.25,.014),.008)*.85,23.);
 return r;}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);vec3 q=mx(p);
 if(i==1)return M(vec3(.035,.034,.045),.25,.22,0.);if(i==2)return M(vec3(.86,.85,.84),.1,.1,0.);if(i==3)return M(vec3(.055,.052,.066),.35,.3,0.);if(i==4)return M(vec3(.022,.022,.03),.5,.5,0.);if(i==5)return M(vec3(.05),.8,.8,0.);
 if(i==6)return M(vec3(.02),.8,.7,0.);if(i==7)return M(vec3(.20,.19,.22),.4,.35,0.);if(i==8)return M(vec3(.032,.031,.042),.2,.18,0.);
 float s=.85+.3*noise(p*vec3(26,9,26));
 if(i==10){vec3 c=vec3(.78,.035,.025)*s;vec2 u=(q.xy-vec2(.27,2.0))/vec2(.25,.30);float d=length(u)+.05*noise(p*30.);if(p.z>.12&&d<1.){c=vec3(.93,.89,.84);if(q.y<1.98){float l=abs(fract((q.y+.25*q.x)*15.)-.5);if(l<.10&&q.x>.2)c=vec3(.65,.07,.05);}}
  if(p.y>1.6&&p.z<-.30)c=vec3(.6,.02,.02)*s;return M(c,.35,.3,0.);}
 if(i==11)return M(vec3(.72,.03,.025)*s,.4,.35,0.);if(i==12)return M(vec3(.015,.13,.62)*s,.4,.35,0.);if(i==13)return M(vec3(.98,.55,.02)*s,.35,.3,0.);if(i==14)return M(vec3(.92,.10,.03)*s,.4,.35,0.);
 if(i==15)return M(vec3(.045,.043,.055),.6,.6,0.);if(i==16)return M(vec3(.72,.16,.18),.5,.5,0.);if(i==17)return M(vec3(.10,.01,.015),.1,.1,0.);
 if(i==18){vec3 e=normalize(q-EY);if(p.x<0.)e.x=-e.x;vec3 g=normalize(vec3(-.10,-.10,1.));float a=acos(clamp(dot(e,g),-1.,1.));vec3 c=vec3(.95,.94,.92);if(a<.66)c=vec3(.10,.05,.01);if(a<.61)c=mix(vec3(1.,.62,.06),vec3(.6,.26,.02),smoothstep(-.4,.2,e.y));if(a<.36)c=vec3(.008);
  if(acos(clamp(dot(e,normalize(vec3(-.32,.06,.95))),-1.,1.))<.12)c=vec3(3.);return M(c,.95,.6,0.);}
 if(i==19)return M(vec3(.50,.30,.36),.2,.2,0.);if(i==20)return M(vec3(.10,.012,.018),.2,.2,0.);
 if(i==21)return M(vec3(.03,.03,.038),.7,.6,0.);if(i==22)return M(vec3(.055,.052,.065),.15,.15,0.);
 vec2 u=note1(p).xy/.25;vec3 c=vec3(.42,.86,.08);if(u.y>.72)c*=.86;vec2 b=u-vec2(0,.16);float d=abs(length(b)-.36);if(b.y<-.27)d=1.;
 d=min(d,min(seg(vec2(abs(b.x),b.y),vec2(.23,-.27),vec2(.15,-.50)),min(seg(b,vec2(-.15,-.5),vec2(.15,-.5)),seg(b,vec2(-.11,-.63),vec2(.11,-.63)))));
 d=min(d,min(seg(vec2(abs(b.x),b.y),vec2(.0,-.12),vec2(.12,.05)),seg(b,vec2(0,-.12),vec2(0,-.48))));for(int k=0;k<5;k++){float a=.25+float(k)*.66;vec2 v=vec2(cos(a),sin(a));d=min(d,seg(b,v*.50,v*.62));}
 if(d<.042)c=vec3(.03,.05,.06);return M(c,.1,.1,0.);}
