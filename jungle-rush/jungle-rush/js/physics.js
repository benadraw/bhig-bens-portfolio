export const C={speed:280,accel:1900,friction:2300,jump:650,gravity:1800,maxFall:1050,coyote:.12,buffer:.12};
export function approach(v,target,amount){return v<target?Math.min(v+amount,target):Math.max(v-amount,target)}
