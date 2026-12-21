import GameObject from './Game_Object';

export default class GoalDoor extends GameObject {
    constructor(x, floorY, requiredScore = 500) {
        super();
        this.pos.set(x, floorY - 58);
        this.width = 34;
        this.height = 58;
        this.isStatic = true;
        this.requiredScore = requiredScore;
        this.celebrationStarted = 0;
        this.open = false;
        this.testStarted = false;
        this.needsReentry = false;
        this.lockedNoticeShown = false;
        this.completed = false;
        this.requiresBoss = false;
        this.bossDefeated = false;
    }

    update(deltaTime, totalTime, objects, mario) {
        if (this.needsReentry && mario && !this.overlaps(mario)) this.needsReentry = false;
    }

    finish(mario) {
        if (this.completed) return;
        this.completed = true;
        this.celebrationStarted = Date.now();
        mario.pos.x = this.pos.x + 8;
        mario.vel.x = 0;
        mario.vel.y = 0;
        mario.status = "completed";
        mario.visible = false;
        mario.score = (mario.score || 0) + 1000;
        window.dispatchEvent(new CustomEvent('mario-level-celebration', { detail: { mario } }));
        setTimeout(() => window.dispatchEvent(new CustomEvent('mario-level-complete', { detail: { mario } })), 1800);
    }

    collides(mario) {
        if (this.completed || this.needsReentry) return;
        if (this.requiresBoss && !this.bossDefeated) {
            if (!this.lockedNoticeShown) {
                this.lockedNoticeShown = true;
                window.dispatchEvent(new CustomEvent('mario-door-locked', {
                    detail: { mario, requiredScore: this.requiredScore, reason: 'boss' }
                }));
            }
            return;
        }
        if (!this.open) {
            if ((mario.score || 0) < this.requiredScore) {
                if (!this.lockedNoticeShown) {
                    this.lockedNoticeShown = true;
                    window.dispatchEvent(new CustomEvent('mario-door-locked', {
                        detail: { mario, requiredScore: this.requiredScore }
                    }));
                }
                return;
            }
            if (!this.testStarted) {
                this.testStarted = true;
                window.dispatchEvent(new CustomEvent('mario-final-test', {
                    detail: { mario, requiredScore: this.requiredScore }
                }));
            }
            return;
        }
        if (this.needsReentry) return;
        this.finish(mario);
    }

    draw(ctx, spriteSheets, camera) {
        const x = this.pos.x - camera.pos.x;
        const y = this.pos.y - camera.pos.y;
        ctx.save();
        ctx.fillStyle = this.open ? '#39a852' : '#8b4b22';
        ctx.strokeStyle = this.open ? '#d9ff9a' : '#ffd76a';
        ctx.lineWidth = 4;
        ctx.fillRect(x, y, this.width, this.height);
        ctx.strokeRect(x + 2, y + 2, this.width - 4, this.height - 4);
        ctx.fillStyle = '#f9df91';
        ctx.fillRect(x + 5, y + 5, this.width - 10, this.height - 10);
        ctx.fillStyle = '#633719';
        ctx.fillRect(x + 9, y + 9, this.width - 18, this.height - 9);
        ctx.fillStyle = '#ffe36e';
        ctx.beginPath();
        ctx.arc(x + 25, y + 31, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(this.open ? 'OFFEN' : (this.requiresBoss && !this.bossDefeated ? 'GEIST' : this.requiredScore + ' ⭐'), x + this.width / 2, y - 6);
        ctx.restore();
        if (this.completed && this.celebrationStarted) {
            const elapsed = Math.min(1.6,(Date.now()-this.celebrationStarted)/1000);
            ctx.save();
            for(let i=0;i<18;i++){
                const angle=(Math.PI*2*i)/18 + elapsed*1.7, rise=elapsed*95 + (i%4)*9;
                const sx=x+this.width/2+Math.cos(angle)*(18+elapsed*30);
                const sy=y+this.height/2+Math.sin(angle)*(12+elapsed*25)-rise, size=4+(i%3)*2;
                ctx.fillStyle=["#ffe36e","#fff7c2","#ff9f43","#8de8ff"][i%4];
                ctx.save();ctx.translate(sx,sy);ctx.rotate(elapsed*3+i);
                ctx.beginPath();
                for(let p=0;p<10;p++){const r=p%2?size*.22:size*.55, a=-Math.PI/2+p*Math.PI/5;const px=Math.cos(a)*r,py=Math.sin(a)*r;if(p===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
                ctx.closePath();ctx.fill();ctx.restore();
            }
            ctx.restore();
        }
    }
}
