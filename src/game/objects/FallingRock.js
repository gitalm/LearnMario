import GameObject from './Game_Object';
import { mushroomMarioHitSound, music } from '../../files';

// Felsbrocken fallen, sobald Mario in ihre Nähe kommt, und tauchen danach erneut auf.
export default class FallingRock extends GameObject {
    constructor(x, startY, trigger) {
        super();
        this.pos.set(x, startY);
        this.startY = startY;
        this.width = 38;
        this.height = 38;
        this.trigger = trigger;
        this.isStatic = true;
        this.fallSpeed = 0;
        this.armed = false;
        this.landedAt = 0;
    }
    update(deltaTime, totalTime, objects, mario) {
        if (!this.armed && mario && mario.pos.x > this.trigger) {
            this.armed = true;
            this.fallSpeed = 80;
        }
        if (this.armed) {
            this.fallSpeed = Math.min(620, this.fallSpeed + 1500 * deltaTime);
            this.pos.y += this.fallSpeed * deltaTime;
            if (this.pos.y > 390) {
                this.pos.y = this.startY;
                this.fallSpeed = 0;
                this.armed = false;
            }
        }
    }
    collides(mario) {
        if (!mario.invinciblity && !mario.quizQuestionPending) {
            if (mario.lives === 2 && !music.paused) mushroomMarioHitSound.play();
            mario.damage();
        }
    }
    draw(ctx, sheets, camera) {
        const x=Math.round(this.pos.x-camera.pos.x), y=Math.round(this.pos.y-camera.pos.y);
        ctx.save();ctx.imageSmoothingEnabled=false;
        ctx.fillStyle='#565d68';ctx.fillRect(x+7,y,24,7);ctx.fillRect(x+2,y+7,34,20);ctx.fillRect(x+7,y+27,24,8);
        ctx.fillStyle='#858d98';ctx.fillRect(x+8,y+5,18,6);ctx.fillRect(x+5,y+14,8,7);
        ctx.fillStyle='#343b46';ctx.fillRect(x+2,y+27,8,6);ctx.fillRect(x+27,y+25,9,8);
        ctx.fillStyle='#c2c8ce';ctx.fillRect(x+13,y+10,5,4);
        ctx.restore();
    }
}
