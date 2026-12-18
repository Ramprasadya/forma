import { shader } from "../shader";
export const renderer = shader(`p+=delta*touch*.26;
col=vec3(.012,.025,.08)+c*.12;
for(int i=0;i<5;i++){
 float k=float(i);
 float u=p.x+.21*k;
 float wave=.18*sin(u*3.+t)+.06*sin(u*7.-t*.8)+.038*sin(14.*u+t*.4);
 float d=p.y-wave+.15-.066*k;
 float rays=.7+.14*sin(80.*u+6.*sin(17.*u+t))+.14*hash(floor(vec2(u*370.,1.)));
 vec3 tint=mix(a,mix(b,c,.5+.5*sin(u*3.+t)),smoothstep(-.4,.46,p.x+.13*k-.18*touch));
 col+=tint*(.24*exp(-abs(d)*16.)+.21*exp(-abs(d)*5.)*smoothstep(-.025,.018,d)*rays);
}
col+=a*touch*.14+step(.998,hash(floor(gl_FragCoord.xy/1.5)))*.36;`);
