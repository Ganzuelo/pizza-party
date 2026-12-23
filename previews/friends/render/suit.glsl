// shared office wardrobe drawn as raised shells on a torso distance
float vee(vec2 q,float top){return max(abs(q.x)-(q.y-.86)*.42,q.y-top)*.9;}
void suit(inout vec2 r,vec3 p,float t,float top){
 U(r,t,1.);
 if(t>.25)return;
 float fz=-p.z;
 float v=vee(p.xy,top+.3);
 U(r,smax(smax(t-.012,v,.02),fz,.02),2.);
 float lap=max(max(abs(abs(p.x)-(p.y-.86)*.42-.075)-.07-.05*smoothstep(1.,1.3,p.y),.86-p.y),p.y-top);
 lap=max(lap,-max(abs(p.y-1.25+.25*(abs(p.x)-.3))-.012,.2-abs(p.x)));
 U(r,smax(smax(t-.035,lap,.03),fz,.02),3.);
 float wt=.035+.05*smoothstep(1.4,.95,p.y);
 float tie=max(abs(p.x)-wt,max(.84+abs(p.x)*.7-p.y,p.y-top));
 U(r,smax(smax(t-.05,tie,.03),fz,.02),4.);
 vec3 k=p-vec3(0,top-.06,0);float knot=max(abs(k.x)-.06-.3*k.y,abs(k.y)-.06);
 U(r,smax(smax(t-.085,knot,.03),fz,.02),4.);
 float bt=length(p.xy-vec2(0.02,.72))-.035;U(r,smax(smax(t-.03,bt,.015),fz,.02),5.);
}
