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
        this.state = 'waiting';
        this.nextDropAt = 2 + Math.random() * 5;
        this.shakeTime = 0;
        this.baseX = x;
        this.respawnAt = 0;
    }
    update(deltaTime, totalTime, objects, mario) {
        if (this.state === 'waiting' && mario && totalTime >= this.nextDropAt
            && mario.pos.x > this.trigger && mario.pos.x < this.trigger + 330) {
            this.state = 'shaking';
            this.shakeTime = 0.75;
        }
        if (this.state === 'shaking') {
            this.shakeTime -= deltaTime;
            this.pos.x = this.baseX + Math.sin(totalTime * 42) * 3.5;
            if (this.shakeTime <= 0) {
                this.state = 'falling';
                this.fallSpeed = 90;
            }
        } else if (this.state === 'falling') {
            this.fallSpeed = Math.min(540, this.fallSpeed + 1150 * deltaTime);
            this.pos.y += this.fallSpeed * deltaTime;
            if (this.pos.y > 390) {
                this.state = 'cooldown';
                this.pos.y = this.startY;
                this.pos.x = this.baseX;
                this.fallSpeed = 0;
                this.respawnAt = totalTime + 8 + Math.random() * 5;
            }
        } else if (this.state === 'cooldown' && totalTime >= this.respawnAt) {
            this.state = 'waiting';
            this.nextDropAt = totalTime + 3 + Math.random() * 5;
        }
    }
    collides(mario) {
        if (this.state === 'falling' && !mario.invinciblity && !mario.quizQuestionPending) {
            if (mario.lives === 2 && !music.paused) mushroomMarioHitSound.play();
            mario.damage();
        }
    }
    draw(ctx, sheets, camera) {
        const x=Math.round(this.pos.x-camera.pos.x), y=Math.round(this.pos.y-camera.pos.y);
        const sheet=sheets.get("fallingRock");
        if (sheet) {
            sheet.draw("rock",ctx,x,y);
            if (this.state === 'shaking') {
                ctx.save();ctx.fillStyle='#fff2a6';ctx.font='bold 14px sans-serif';ctx.fillText('!',x+14,y-5);ctx.restore();
            }
            return;
        }
    }
}
