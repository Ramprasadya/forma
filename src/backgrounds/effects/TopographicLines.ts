import { shader } from "../shader";
export const renderer = shader(`p+=delta*touch*.55;
float h=sin(4.*p.x+t*.28)+cos(p.y*5.+t*.4)+.55*sin(5.*length(p+.3*sin(t)))+.2*cos(p.x*7.-p.y*6.+t);
float d=abs(fract(h*(3.+density*3.)-.3*t)-.5);
col=a*.095+mix(b,c,.5+.5*sin(h+t*.42))*(.75*(1.-smoothstep(.006,.052,d))+.12*exp(-10.*d));`);
