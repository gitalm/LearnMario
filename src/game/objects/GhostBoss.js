import GameObject from './Game_Object';
import { stomp2Sound, mushroomMarioHitSound, music } from '../../files';

export default class GhostBoss extends GameObject {
    constructor(x, y, goalDoor) {
        super();
        this.pos.set(x,y); this.baseX=x; this.baseY=y;
        this.width=72; this.height=68; this.isStatic=true;
        this.goalDoor=goalDoor; this.hits=0; this.defeated=false;
    }
    update(deltaTime,totalTime) {
        if (!this.defeated) {
            this.pos.x=this.baseX+Math.sin(totalTime*1.35)*34;
            this.pos.y=this.baseY+Math.sin(totalTime*2.1)*12;
        }
    }
    collides(mario) {
        if (this.defeated || mario.quizQuestionPending) return;
        const stomped=mario.vel.y>0 && mario.getBottom()>this.getTop()
            && mario.getLastBottom()<=this.getTop()+10;
        if (stomped) {
            this.hits++;
            mario.stomp.bounce();
            if (!music.paused) { stomp2Sound.currentTime=0; stomp2Sound.play(); }
            if (this.hits>=4) {
                this.defeated=true;
                this.goalDoor.bossDefeated=true;
                window.dispatchEvent(new CustomEvent('mario-boss-defeated'));
            }
        } else if (!mario.invinciblity) {
            if (mario.lives===2 && !music.paused) mushroomMarioHitSound.play();
            mario.damage();
        }
    }
    draw(ctx,sheets,camera) {
        const x=Math.round(this.pos.x-camera.pos.x), y=Math.round(this.pos.y-camera.pos.y);
        const sheet=sheets.get("ghostBoss");
        if (sheet && !this.defeated) {
            sheet.draw(this.hits % 2 ? "ghost2" : "ghost1",ctx,x,y);
            ctx.save();ctx.fillStyle='#16243b';ctx.font='bold 12px Arial';ctx.textAlign='center';
            ctx.fillText('GEIST '+this.hits+'/4',x+36,y-7);
            for(let i=0;i<4;i++){ctx.fillStyle=i<this.hits?'#7b8795':'#ffd95b';ctx.fillRect(x+13+i*12,y+62,9,5);}
            ctx.restore();return;
        }
        ctx.save();ctx.imageSmoothingEnabled=false;
        if (!this.defeated) {
            // Geist mit ausdrucksstarkem Gesicht; die vier Treffer werden oben angezeigt.
            ctx.fillStyle='#d9f3ff';ctx.fillRect(x+15,y+4,42,45);
            ctx.fillRect(x+8,y+15,56,30);ctx.fillRect(x+3,y+25,66,23);
            ctx.fillRect(x+3,y+45,12,12);ctx.fillRect(x+24,y+45,12,12);ctx.fillRect(x+46,y+45,12,12);
            ctx.fillStyle='#8ccce8';ctx.fillRect(x+12,y+15,8,26);ctx.fillRect(x+54,y+15,8,26);
            ctx.fillStyle='#182a45';ctx.fillRect(x+20,y+20,8,13);ctx.fillRect(x+45,y+20,8,13);
            ctx.fillStyle='#fff';ctx.fillRect(x+22,y+21,3,4);ctx.fillRect(x+47,y+21,3,4);
            ctx.fillStyle='#8e3047';ctx.fillRect(x+31,y+38,12,5);
            ctx.fillStyle='#fff';ctx.fillRect(x+33,y+37,3,4);ctx.fillRect(x+39,y+37,3,4);
        } else {
            ctx.fillStyle='rgba(220,245,255,.55)';ctx.fillRect(x+15,y+20,42,28);
        }
        ctx.fillStyle='#16243b';ctx.font='bold 12px Arial';ctx.textAlign='center';
        ctx.fillText('GEIST '+this.hits+'/4',x+36,y-7);
        for(let i=0;i<4;i++){ctx.fillStyle=i<this.hits?'#7b8795':'#ffd95b';ctx.fillRect(x+13+i*12,y+62,9,5);}
        ctx.restore();
    }
}
