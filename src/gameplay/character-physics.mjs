/**
 * Project Aether — character movement physics (world-plane, isometric camera).
 * Frame-rate independent acceleration, braking, sprint stamina and dodge impulse.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function createCharacterPhysics({walkSpeed=178,sprintMultiplier=1.32,dodgeSpeed=570,acceleration=1050,braking=1450,staminaMax=100,sprintDrain=19,staminaRegen=14,dodgeCost=28}={}) {
  return {
    config:{walkSpeed,sprintMultiplier,dodgeSpeed,acceleration,braking,staminaMax,sprintDrain,staminaRegen,dodgeCost},
    step(state,input,dt,mods={}) {
      const c=this.config,delta=clamp(Number(dt)||0,0,0.05);
      let ix=clamp(Number(input.x)||0,-1,1),iy=clamp(Number(input.y)||0,-1,1);
      const magnitude=Math.hypot(ix,iy);if(magnitude>1){ix/=magnitude;iy/=magnitude}
      let stamina=clamp(Number.isFinite(state.stamina)?state.stamina:c.staminaMax,0,c.staminaMax);
      const dash=Number(state.dodgeTime)>0;
      const wantsSprint=!!input.sprint&&magnitude>.04&&!dash&&stamina>0;
      if(wantsSprint)stamina=Math.max(0,stamina-c.sprintDrain*(1-clamp(Number(mods.staminaCostReduction)||0,0,.8))*delta);
      else stamina=Math.min(c.staminaMax,stamina+c.staminaRegen*(Number(mods.staminaRegenMultiplier)||1)*delta*(magnitude<.04?1.25:1));
      const speed=(c.walkSpeed*(wantsSprint?c.sprintMultiplier:1))*(Number(mods.speedMultiplier)||1)*(mods.attacking&&!dash?.68:1);
      let vx=Number(state.vx)||0,vy=Number(state.vy)||0;
      if(dash){const angle=Number(state.dodgeAngle)||0;vx=Math.cos(angle)*c.dodgeSpeed;vy=Math.sin(angle)*c.dodgeSpeed}
      else {
        const tx=ix*speed,ty=iy*speed,rate=magnitude>.04?c.acceleration:c.braking,blend=Math.min(1,rate*delta/Math.max(1,Math.hypot(tx-vx,ty-vy)));
        vx+=(tx-vx)*blend;vy+=(ty-vy)*blend;
      }
      const x=clamp((Number(state.x)||0)+vx*delta,-900,900),y=clamp((Number(state.y)||0)+vy*delta,-900,900);
      return {x,y,vx,vy,stamina,moving:Math.hypot(vx,vy)>8,sprinting:wantsSprint,directionX:ix,directionY:iy};
    },
    beginDodge(state,angle,costReduction=0) {
      const cost=this.config.dodgeCost*(1-clamp(Number(costReduction)||0,0,.8));
      if((Number(state.stamina)||0)<cost)return false;
      state.stamina=Math.max(0,(Number(state.stamina)||0)-cost);
      state.dodgeAngle=Number.isFinite(angle)?angle:0;state.dodgeTime=.24;
      return true;
    }
  };
}
