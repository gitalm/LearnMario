import GameObject from './Game_Object';
import BoxJump from '../behaviors/Box_Jump';
import { itemEmergingSound, stomp2Sound,music } from '../../files';

export default class MysteryBox extends GameObject {
    constructor(x,y, tile) {
        super();
        // this.item = item;
        this.tile = tile;
        this.addBehavior(new BoxJump());
        this.width = 29;
        this.height = 29;
        this.isStatic = true;
        this.pos.x = this.width * x;
        this.pos.y = this.height * y;
        this.originalPos = this.height * y;
        this.frame = "mysteryBox1";
        this.hit = false;
        this.rearmAt = null;
        this.heartRewardUsed = false;
        this.status = "ignoreCollisions";
        this.boxIdleAnimation = ["mysteryBox1", "mysteryBox2", "mysteryBox3", "mysteryBox4"];

    }
    collides(mario) {
        const overlapsX = mario.getRight() > this.getLeft() && mario.getLeft() < this.getRight();
        // Kopfstoß von unten: die vorherige Kopfposition muss unterhalb der Box liegen.
        if (overlapsX && mario.vel.y < 0 && mario.getTop() < this.getBottom()
            && mario.getLastTop() >= this.getBottom()) {
            if (!music.paused) {
                stomp2Sound.currentTime = 0;
                stomp2Sound.play();
            }
            mario.pos.y = this.getBottom();
            mario.vel.y = 0;
            mario.jump.cancel();
            if (this.hit) return;
            this.hit = true;
            const rewardType = this.tile.item === "heart" && !this.heartRewardUsed ? "heart" : "question";
            if (rewardType === "heart") this.heartRewardUsed = true;
            this.status = "collided";
            if (this.boxJump) this.boxJump.start();
            window.dispatchEvent(new CustomEvent('mario-quiz-question', { detail: {
                mario, source: "box", rewardType
            } }));
            return;
        }
        // Auch beim Ducken bleiben Frageboxen seitlich feste Hindernisse.
        if (mario.crouch && mario.crouch.active && mario.vel.x !== 0) {
            if (mario.vel.x > 0 && mario.getLastRight() <= this.getLeft()) {
                mario.pos.x = this.getLeft() - mario.width;
                mario.vel.x = 0;
            } else if (mario.vel.x < 0 && mario.getLastLeft() >= this.getRight()) {
                mario.pos.x = this.getRight();
                mario.vel.x = 0;
            }
        }
    }
    update(deltaTime, totalTime, objects) {
        this.behaviors.forEach(behavior => {
            behavior.update(this, deltaTime, objects); //takes in object and deltaTime
        });
        // Getroffene Boxen werden nach kurzer Pause wieder zu Übungsboxen.
        if (this.hit && this.tile.name === "singlePlatform") {
            if (this.rearmAt === null) this.rearmAt = totalTime + 3.2;
            if (totalTime >= this.rearmAt) {
                this.tile.name = "mysteryBox";
                this.tile.type = "box";
                this.hit = false;
                this.status = "ignoreCollisions";
                this.pos.y = this.originalPos;
                this.vel.y = 0;
                this.rearmAt = null;
            }
        }
        this.decideFrame(totalTime, objects);
    }
    decideFrame(totalTime, objects) {
        if (this.status === "ignoreCollisions") {
            this.frame = this.animationFrame(this.boxIdleAnimation, totalTime, 0.20);
        } else {
            this.frame = "singlePlatform";
        }
    }
    setToTile(){
        this.tile.name = "singlePlatform";
        this.tile.type = "ground";
        
        // Lernboxen erzeugen keine Pilze/Power-ups: Das Quiz ist die Belohnung.
        // Die Box wird nach kurzer Pause wieder zur Fragebox und bleibt benutzbar.
        if (!music.paused) itemEmergingSound.play();
    }

    draw(ctx, spriteSheets, camera) {
        const x = this.pos.x - camera.pos.x, y = this.pos.y - camera.pos.y;
        spriteSheets.get("background").draw(this.frame, ctx, x, y);
        if (!this.hit) {
            ctx.save();
            if (this.tile.item === "heart") {
                ctx.fillStyle = "#e53935";
                ctx.fillRect(x + 2, y + 2, 25, 25);
                ctx.strokeStyle = "#7f1010";
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 2, y + 2, 25, 25);
                ctx.font = "bold 19px sans-serif";
                ctx.fillStyle = "#fff";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("♥", x + 14.5, y + 14);
            } else {
                ctx.font = "bold 17px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#fff";
                ctx.shadowColor = "#573400";
                ctx.shadowBlur = 2;
                ctx.fillText("?", x + 14.5, y + 14);
            }
            ctx.restore();
        }
    }
}

