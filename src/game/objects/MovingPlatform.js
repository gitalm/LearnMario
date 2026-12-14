import GameObject from './Game_Object';

// Horizontale Plattform, die Mario beim Landen trägt und mitnimmt.
export default class MovingPlatform extends GameObject {
    constructor(x1, x2, y, width = 104, speed = 0.72) {
        super();
        this.pos.set(x1, y);
        this.lastPos.set(x1, y);
        this.x1 = x1;
        this.x2 = x2;
        this.width = width;
        this.height = 18;
        this.speed = speed;
        this.isStatic = true;
        this.phase = 0;
    }
    update(deltaTime) {
        this.lastPos.set(this.pos.x, this.pos.y);
        this.phase += deltaTime * this.speed;
        const span = Math.max(1, this.x2 - this.x1);
        const cycle = this.phase % 2;
        const t = cycle <= 1 ? cycle : 2 - cycle;
        this.pos.x = this.x1 + t * span;
    }
    collides(mario) {
        if (!mario || mario.vel.y < 0) return;
        const previousOverlap = mario.getLastRight() > this.lastPos.x
            && mario.getLastLeft() < this.lastPos.x + this.width;
        const wasStanding = previousOverlap && Math.abs(mario.getLastBottom() - this.lastPos.y) < 10;
        if (wasStanding) mario.pos.x += this.pos.x - this.lastPos.x;
        const overlapsX = mario.getRight() > this.pos.x && mario.getLeft() < this.pos.x + this.width;
        if (overlapsX && mario.getBottom() >= this.pos.y
            && mario.getLastBottom() <= this.lastPos.y + 10) {
            mario.pos.y = this.pos.y - mario.height;
            mario.vel.y = 0;
            mario.isGrounded = true;
            if (mario.jump) mario.jump.isGrounded = true;
        }
    }
    draw(ctx, sheets, camera) {
        const x = Math.round(this.pos.x - camera.pos.x), y = Math.round(this.pos.y - camera.pos.y);
        ctx.save();
        ctx.fillStyle = '#7b5636'; ctx.fillRect(x, y + 4, this.width, this.height - 4);
        ctx.fillStyle = '#d5a45d'; ctx.fillRect(x + 3, y, this.width - 6, 7);
        ctx.fillStyle = '#f3d18a';
        for (let i = 10; i < this.width - 5; i += 22) ctx.fillRect(x + i, y + 8, 5, 5);
        ctx.strokeStyle = '#3e332b'; ctx.lineWidth = 2; ctx.strokeRect(x, y + 2, this.width, this.height - 2);
        ctx.restore();
    }
}
