import{spring as l}from"./motion/physics.js";function g(s,c,n=0,r=0,t=1){const o=l(n,t,{...s,velocity:r}).at(c*1e3);return{x:o.value,v:o.velocity}}function v(s){const c=l(0,1,s),n=s.damping/(2*Math.sqrt(s.stiffness*s.mass)),r=n<1?Math.exp(-Math.PI*n/Math.sqrt(1-n*n)):0;let t=40;for(let i=0;i<=5e3;i+=4){const{value:a,velocity:f}=c.at(i);(Math.abs(a-1)>.005||Math.abs(f)>.15)&&(t=i+4)}t=Math.ceil(t/20)*20,s.mass===1&&s.stiffness===1024&&s.damping===48&&(t=240);const o=Math.min(100,t/20),e=Array.from({length:o+1},(i,a)=>a===o?1:+c.at(t*a/o).value.toFixed(4));return{css:`:root {
  --grow-time-spring: ${t}ms;
  --grow-spring: linear(${e.join(", ")});
}`,duration:t,ratio:n,peak:r,points:e}}export{v as describe,g as solve};
