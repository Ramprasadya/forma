import { shader } from "../shader";
export const renderer = shader(`p-=delta*touch*.95;
for(int i=1;i<=5;i++){
float n=float(i);
p+=.23/n*vec2(cos(3.*p.y*n+t*.63+n),sin(4.*p.x*n-t*.7));
}
float k=sin(p.x*4.-p.y*5.+t);
col=mix(a,b,smoothstep(-.9,.7,k));
col=mix(col,c,smoothstep(-.2,1.,cos(4.*p.y+t*.7)));
col+=.13*pow(.5+.5*sin(9.*p.x+6.*p.y),6.);`);
