import { shader } from "../shader";
export const renderer = shader(`p+=delta*touch*.28;
float first=length(p-vec2(.6*sin(t),.32*cos(t*.78)));
float second=length(p-vec2(.7*cos(.85*t),-.28*sin(t)));
col=mix(a,b,smoothstep(0.,1.35,first));
col=mix(col,c,.84*exp(-1.8*second*second)+.12*touch);`);
