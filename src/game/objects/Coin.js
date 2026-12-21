import GameObject from './Game_Object';
export default class Coin extends GameObject {
  constructor(x,y){super();this.pos.set(x,y);this.width=18;this.height=18;this.vel.y=-95;this.collected=false;this.age=0;}
  update(dt){this.age+=dt;if(this.age>12)this.collected=true;}
  collides(mario){
    if(this.collected||!mario)return;
    this.collected=true;mario.coins=(mario.coins||0)+1;mario.score=(mario.score||0)+25;
    window.dispatchEvent(new CustomEvent("mario-coin-collected",{detail:{mario,coin:this}}));
  }
  draw(ctx,sheets,camera){
    const x=this.pos.x-camera.pos.x+9,y=this.pos.y-camera.pos.y+9;
    ctx.save();ctx.fillStyle="#f7bf32";ctx.strokeStyle="#9a6508";ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,7,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle="#fff0a8";ctx.fillRect(x-1,y-5,2,10);ctx.restore();
  }
}