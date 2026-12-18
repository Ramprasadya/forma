import { shader } from "../shader";
export const renderer =
  shader(`vec2 beam=p-vec2(-.34+sin(.7*t)*.24,.72)-power*(pointer-.5)*.55;
float angle=atan(beam.x,-beam.y);
float glow=pow(max(0.,cos(angle*3.-t*.18)),4.);
float rays=.0;
for(int i=1;i<6;i++){
 float n=float(i);
 rays+=pow(.5+.5*sin(13.*angle*n+t*.42*n),6.)/n;
}
col=.045*c+mix(a,b,.5+.5*sin(angle*4.+t))*(rays*.4+glow*.42)*exp(-1.6*length(beam))*(1.5+uv.y);`);
