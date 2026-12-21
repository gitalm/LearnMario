import GameObject from './Game_Object';
import { mushroomMarioHitSound, music } from '../../files';

// Eine fallende Blüte kündigt ihren Fall durch Wackeln und ein Ausrufezeichen an.
export default class FallingFlower extends GameObject {
    constructor(x, startY, trigger) {
        super();
        this.pos.set(x, startY);
        this.startY = startY;
        this.width = 34;
        this.height = 42;
        this.trigger = trigger;
        this.isStatic = true;
        this.baseX = x;
        this.state = 'waiting';
        this.nextDropAt = 1.5 + Math.random() * 3;
        this.shakeTime = 0;
        this.fallSpeed = 0;
        this.respawnAt = 0;
    }
    update(deltaTime, totalTime, objects, mario) {
        if (this.state === 'waiting' && mario && totalTime >= this.nextDropAt
            && mario.pos.x > this.trigger && mario.pos.x < this.trigger + 210) {
            this.state = 'shaking';
            this.shakeTime = 0.9;
        } else if (this.state === 'shaking') {
            this.shakeTime -= deltaTime;
            this.pos.x = this.baseX + Math.sin(totalTime * 38) * 3;
            if (this.shakeTime <= 0) {
                this.state = 'falling';
                this.fallSpeed = 30;
            }
        } else if (this.state === 'falling') {
            this.fallSpeed = Math.min(390, this.fallSpeed + 700 * deltaTime);
            this.pos.y += this.fallSpeed * deltaTime;
            if (this.pos.y > 395) {
                this.state = 'cooldown';
                this.pos.set(this.baseX, this.startY);
                this.fallSpeed = 0;
                this.respawnAt = totalTime + 7 + Math.random() * 4;
            }
        } else if (this.state === 'cooldown' && totalTime >= this.respawnAt) {
            this.state = 'waiting';
            this.nextDropAt = totalTime + 2 + Math.random() * 4;
        }
    }
    collides(mario) {
        if (this.state === 'falling' && !mario.invinciblity && !mario.quizQuestionPending) {
            if (mario.lives === 2 && !music.paused) mushroomMarioHitSound.play();
            mario.damage();
        }
    }
    draw(ctx, sheets, camera) {
        if (this.state === 'cooldown') return;
        const x = Math.round(this.pos.x - camera.pos.x), y = Math.round(this.pos.y - camera.pos.y);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (this.state === 'shaking') {
            ctx.fillStyle = '#fff2a6';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('!', x + 23, y - 4);
        }
        ctx.strokeStyle = '#247b35'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + 17, y + 23); ctx.lineTo(x + 17, y + 41); ctx.stroke();
        ctx.fillStyle = '#39a94b';
        ctx.beginPath(); ctx.ellipse(x + 10, y + 32, 8, 4, -.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 24, y + 36, 8, 4, .4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f6c94b';
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            ctx.beginPath(); ctx.arc(x + 17 + Math.cos(a) * 9, y + 12 + Math.sin(a) * 9, 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#8c4a24';
        ctx.beginPath(); ctx.arc(x + 17, y + 12, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x + 15, y + 10, 1.8, 0, Math.PI * 2); ctx.arc(x + 20, y + 10, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}
