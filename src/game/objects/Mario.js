import GameObject from './Game_Object';
import Jump from '../behaviors/Jump';
import JumpOnLose from '../behaviors/Jump_On_Lose';
import Walk from '../behaviors/Walk';
import Stomp from '../behaviors/Stomp';
import Invincible from '../behaviors/Invincible';
import Crouch from '../behaviors/Crouch';
import { stomp1Sound, stomp2Sound, mushroomMarioHitSound, marioLoseSound, music } from '../../files';

export default class Mario extends GameObject {
    constructor(){
        super();
        this.width = 29;
        this.height = 40;
        this.lives = 1;
        this.quizEnergy = 10;
        this.hearts = 3;
        this.coins = 0;
        this.score = 0;
        this.safePosition = { x: 0, y: 250 };
        this.invinciblity = false;
        this.addBehavior(new Jump());
        this.addBehavior(new JumpOnLose());
        this.addBehavior(new Walk());
        this.addBehavior(new Stomp());
        this.addBehavior(new Invincible());
        this.addBehavior(new Crouch());
        this.status = "idle"; //other statuses are walking, jumping 
        this.mario = "regularMario";
        this.facing = "right";
        this.frame = "idleRight"
        this.walkRightFrames = ["walkingRight", "idleRight"];
        this.walkRightFramesMushroom = ["walkingRight1", "walkingRight2", "idleRight"];
        this.walkLeftFrames = ["walkingLeft", "idleLeft"];
        this.walkLeftFramesMushroom = ["walkingLeft1", "walkingLeft2", "idleLeft"];
    }
    update(deltaTime,totalTime) {
        if (this.hitEffect > 0) this.hitEffect = Math.max(0, this.hitEffect - deltaTime);
        this.behaviors.forEach(behavior => {
            behavior.update(this, deltaTime); //takes in object and deltaTime
        })
        // Nur echte Landungen sichern. Game setzt isGrounded vor jedem
        // neuen Physikschritt zurück; so wandert der Rückkehrpunkt nie in die Luft.
        if (this.isGrounded && this.vel.y === 0 && this.pos.y < 400 && this.status !== "ignoreCollisions") {
            this.safePosition = { x: Math.max(0, this.pos.x), y: this.pos.y };
        }

        // Stürze in Level-Lücken beenden das Spiel nicht: zum letzten Bodenpunkt zurück.
        if (this.pos.y > 460 && this.hearts > 0 && this.lives > 0) {
            const safe = this.safePosition || { x: 0, y: 250 };
            this.pos.set(Math.max(0, safe.x), safe.y);
            this.lastPos.set(this.pos.x, this.pos.y);
            this.vel.x = 0;
            this.vel.y = 0;
            this.isGrounded = true;
            this.status = "idle";
            this.visible = true;
            this.frame = this.facing === "left" ? "idleLeft" : "idleRight";
        }
        this.decideFrame(totalTime);
        if (this.invinciblity && this.lives === 1 && this.invincible.duration > 0.22) {
            if (Math.floor(totalTime / 0.2) % 2) {
                this.frame = "transparent"
            }
        }
    }

    decideFrame(totalTime){
        if (this.lives === 0) {
            this.width = 29;
            this.height = 40;
            this.mario = "regularMario";
            // this.status = "ignoreCollisions";
            if (this.frame !== "lose") this.jumpOnLose.start();
            this.frame = "lose";
            if (!music.paused) marioLoseSound.play();
            return;
        } else if ( this.lives === 1 ) {
            this.width = 29;
            this.height = 40;
            this.mario = "regularMario";
        } else if (this.lives === 2) {
            this.width = 34;
            this.height = 56;
            this.mario = "mushroomMario";
        }



        if (!this.isGrounded ) {
            if (this.mario === "regularMario" || this.vel.y < 0) {

                this.status = "jumping"
                if (this.vel.x > 0) {
                    this.facing = "right";
                    this.frame = "jumpingRight";
                } else if ( this.vel.x === 0) {
                    this.frame = (this.facing === "right") ? "jumpingRight" : "jumpingLeft";
                } else {
                    this.facing = "left";
                    this.frame = "jumpingLeft";
                }
            } else {
                this.status = "falling"
                if (this.vel.x > 0) {
                    this.facing = "right";
                    this.frame = "fallingRight";
                } else if (this.vel.x === 0) {
                    this.frame = (this.facing === "right") ? "fallingRight" : "fallingLeft";
                } else {
                    this.facing = "left";
                    this.frame = "fallingLeft";
                }

            }
        } else if (this.vel.x > 0) {
            this.status = "walking";
            this.facing = "right"
            const totalDistance = Math.abs(this.walk.distance / 800)
            if (this.lives === 2) {

                const frameIdx = Math.floor( totalDistance % this.walkRightFramesMushroom.length)
                this.frame = this.walkRightFramesMushroom[frameIdx];
            } else {
                const frameIdx = Math.floor( totalDistance % this.walkRightFrames.length)
                this.frame = this.walkRightFrames[frameIdx];

            }
        } else if (this.vel.x < 0) {
            this.status = "walking";
            this.facing = "left"
            const totalDistance = Math.abs(this.walk.distance / 800)
            if (this.lives === 2) {
                const frameIdx = Math.floor(totalDistance % this.walkLeftFramesMushroom.length);
                this.frame = this.walkLeftFramesMushroom[frameIdx];
            } else {
                const frameIdx = Math.floor( totalDistance % this.walkLeftFrames.length);
                this.frame = this.walkLeftFrames[frameIdx];
            }
        } else {
            if (this.status === "idle" && !this.crouch.active) {
                this.frame = (this.facing === "right") ? "idleRight" : "idleLeft";
                return;
            }
            if (this.facing === "right") {
                if (this.crouch.active) {
                    this.status = "crouch";
                    this.frame = "crouchingRight";
                    if(this.mario === "regularMario") {
                        this.height = 29;
                        this.mario = "crouchingRegularMario";
                    } else {
                        this.height = 32;
                        this.mario = "crouchingMushroomMario";
                    }
                } else {
                    this.status = "idle";
                    this.frame = "idleRight";
                    this.mario = "regularMario";
                }
            } else if (this.facing === "left") {
                if (this.crouch.active) {
                    this.status = "crouch";
                    this.frame = "crouchingLeft";
                    if (this.mario === "regularMario") {
                        this.height = 29;
                        this.width = 29;
                        this.mario = "crouchingRegularMario";
                    } else {
                        this.height = 32;
                        this.width = 29;
                        this.mario = "crouchingMushroomMario";
                    }
                } else {
                    this.status = "idle";
                    this.frame = "idleLeft";
                    this.mario = "regularMario";
                }            
            }

        }
    }
    // getTop(){
    //     return this.pos.y + 5;
    // }
    draw(ctx, spriteSheets, camera){
        if (this.visible === false) return;
        // ctx.strokeStyle = 'red';
        // ctx.beginPath();
        // ctx.rect(this.getLeft() - camera.pos.x, 
        //     this.getTop() - camera.pos.y,
        //     this.width, this.height);
        // ctx.stroke();

        spriteSheets.get(this.mario).draw(this.frame, ctx, this.pos.x - camera.pos.x, this.pos.y - camera.pos.y);
        if (this.hitEffect > 0) {
            const cx=this.pos.x-camera.pos.x+this.width/2, cy=this.pos.y-camera.pos.y+this.height/2;
            const progress=1-this.hitEffect/0.5, radius=12+progress*25;
            ctx.save();ctx.globalAlpha=this.hitEffect/0.5;
            ctx.strokeStyle=this.hitEffectSource==='rocket'?'#ff9b38':'#fff1a8';
            ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.stroke();
            for(let i=0;i<8;i++){
                const a=i*Math.PI/4+progress*.5;
                const x1=cx+Math.cos(a)*(radius+3),y1=cy+Math.sin(a)*(radius+3);
                const x2=cx+Math.cos(a)*(radius+10),y2=cy+Math.sin(a)*(radius+10);
                ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
            }
            ctx.fillStyle='#fff4bf';ctx.font='bold 12px Arial';ctx.textAlign='center';
            if(this.hitEffectSource==='rocket')ctx.fillText('OUCH!',cx,cy-radius-7);
            ctx.restore();
        }
    }

    damage(source){
        if (this.invinciblity) return;
        this.hitEffect=0.5;
        this.hitEffectSource=source||'enemy';
        if (this.lives === 2) {
            if (!music.paused) mushroomMarioHitSound.play();
            this.lives = 1;
        }
        this.hearts = Math.max(0, (this.hearts === undefined ? 3 : this.hearts) - 1);
        if (this.hearts === 0) {
            this.lives = 0;
            this.vel.x = 0;
            this.frame = "lose";
            this.jumpOnLose.start();
            return;
        }
        this.invinciblity = true;
        this.invincible.start();
    }
}