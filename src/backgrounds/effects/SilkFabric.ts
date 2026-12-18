import { shader } from "../shader";
export const renderer = shader(`p+=delta*touch*.42;
vec2 q=vec2(p.x*.9+p.y*.68,p.y-.33*p.x);
float v=q.y*5.+sin(q.x*4.+t)*1.3+sin(q.x*2.3-q.y*3.-t*.55);
float fold=sin(v+sin(v*.82+t*.42)*1.5);
float sheen=pow(max(0.,1.-abs(fold-.52)),5.);
col=mix(a,b,.45+.42*fold)*(.5+.36*fold)+c*sheen*.8;
col+=b*.23*pow(.5+.5*cos(3.*v),12.);
col*=.86+.14*sin(v*18.);`);
