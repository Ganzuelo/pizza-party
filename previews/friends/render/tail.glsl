vec3 toModel(vec3 p){p.xz=R(A)*p.xz;return p;}
float D(vec3 p){return map(toModel(p)).x;}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*D(p+e.xyy)+e.yyx*D(p+e.yyx)+e.yxy*D(p+e.yxy)+e.xxx*D(p+e.xxx));}
float shadow(vec3 p,vec3 l){float t=.03,s=1.;for(int i=0;i<36;i++){float h=D(p+l*t);s=min(s,9.*h/t);t+=clamp(h,.02,.16);if(s<.01||t>3.)break;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.045*float(i);o+=(h-D(p+n*h))*s;s*=.75;}return clamp(1.-1.5*o,0.,1.);}
vec3 env(vec3 d){float u=d.y*.5+.5;vec3 c=mix(vec3(.10,.08,.14),vec3(.62,.66,.85),u);
 c+=vec3(1.,.9,.7)*2.2*smoothstep(.86,.95,dot(d,normalize(vec3(-.55,.65,.6))));
 c+=vec3(1.,.6,.25)*1.0*smoothstep(.6,.95,dot(d,normalize(vec3(.8,.25,-.45))));return c;}
void main(){
 vec2 uv=((gl_FragCoord.xy+off)/res-.5);
 vec3 ta=CENTER, ro=ta+vec3(0,.9,9.);vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 rd=normalize(f+(uv.x*r+uv.y*u)*SPAN/9.);
 float t=6.;bool hit=false;vec3 p;for(int i=0;i<230;i++){p=ro+rd*t;float d=D(p);if(d<.0009){hit=true;break;}t+=d*.62;if(t>12.)break;}
 if(!hit){O=vec4(0);return;}
 vec3 q=toModel(p);float id=map(q).y;vec3 n=nrm(p);M m=mat(id,q,n);
 vec3 L=normalize(vec3(-.55,.85,.75));float sh=shadow(p+n*.006,L),a=ao(p,n);
 float nl=dot(n,L);float w=smoothstep(-.25,1.,nl);
 vec3 c=m.c*(vec3(1.28,1.12,.94)*w*mix(.3,1.,sh)*1.2);
 c+=m.c*mix(vec3(.32,.24,.30),vec3(.50,.53,.70),n.y*.5+.5)*a*.85;
 c+=m.c*vec3(.45,.55,.9)*max(dot(n,normalize(vec3(.3,.1,.9))),0.)*.22*a;
 c+=m.c*m.c*vec3(.5,.22,.12)*(1.-w)*.35; // subsurface bounce
 float fr=pow(1.-max(dot(n,-rd),0.),3.);
 vec3 rf=reflect(rd,n);vec3 h=normalize(L-rd);
 c+=pow(max(dot(n,h),0.),mix(8.,220.,m.g))*m.spec*vec3(1.,.95,.85)*mix(.2,1.,sh)*(1.+m.g*2.);
 c+=env(rf)*mix(.04,.75,fr)*m.g*m.spec*a;
 c=mix(c,m.c*env(rf)*1.9+c*.4,m.metal);
 float rim=smoothstep(.45,1.,1.-max(dot(n,-rd),0.));
 c+=(m.c*.8+.12)*rim*vec3(1.35,.78,.32)*smoothstep(-.1,.7,dot(n,normalize(vec3(.85,.35,-.4))))*1.3;
 c+=(m.c*.6+.08)*rim*vec3(.5,.55,1.)*smoothstep(0.,.8,dot(n,normalize(vec3(-.9,.1,-.3))))*.7;
 c=c*(1.+c*.12)/(1.+c*.42);c=pow(max(c,0.),vec3(1./2.2));
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.14);O=vec4(clamp(c,0.,1.),1);}
