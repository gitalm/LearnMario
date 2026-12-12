import GameObject from './Game_Object';

export default class GoalDoor extends GameObject {
    constructor(x, floorY) {
        super();
        this.pos.set(x, floorY - 58);
        this.width = 34;
        this.height = 58;
        this.isStatic = true;
        this.requiredScore = 500;
        this.open = false;
        this.testStarted = false;
        this.needsReentry = false;
        this.lockedNoticeShown = false;
        this.completed = false;
    }

    update(deltaTime, totalTime, objects, mario) {
        if (this.open && this.needsReentry && mario && !this.overlaps(mario)) this.needsReentry = false;
    }

    collides(mario) {
        if (this.completed) return;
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
        this.completed = true;
        // Mario geht in die Tür hinein und verschwindet anschließend.
        mario.pos.x = this.pos.x + 8;
        mario.vel.x = 0;
        mario.vel.y = 0;
        mario.status = "completed";
        mario.visible = false;
        mario.score = (mario.score || 0) + 1000;
        window.dispatchEvent(new CustomEvent('mario-level-complete', { detail: { mario } }));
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
        ctx.fillText(this.open ? 'OFFEN' : '500 ⭐', x + this.width / 2, y - 6);
        ctx.restore();
    }
}
