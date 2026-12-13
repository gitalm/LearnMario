import GameObject from './Game_Object';
import { mushroomMarioHitSound, music } from '../../files';

// Klassische Piranha-Pflanze: taucht periodisch aus dem Boden auf.
export default class PiranhaPlant extends GameObject {
    constructor(x, groundY) {
        super();
        this.pos.set(x, groundY - 54);
        this.width = 42;
        this.height = 54;
        this.isStatic = true;
        this.baseY = groundY - 54;
        this.phase = Math.random() * Math.PI * 2;
    }
    update(deltaTime, totalTime) {
        const wave = (Math.sin(totalTime * 2.2 + this.phase) + 1) / 2;
        this.pos.y = this.baseY + (wave < 0.28 ? 42 : 0);
    }
    collides(mario) {
        if (!mario.invinciblity && !mario.quizQuestionPending) {
            if (mario.lives === 2 && !music.paused) mushroomMarioHitSound.play();
            mario.damage();
        }
    }
    draw(ctx, sheets, camera) {
        const sheet = sheets.get("piranhaPlant");
        if (sheet) {
            const frame = this.animationFrame(["plant1","plant2","plant3","plant4"], this.phase + this.baseY, 0.18);
            sheet.draw(frame, ctx, this.pos.x - camera.pos.x, this.pos.y - camera.pos.y);
            return;
        }
        const x = Math.round(this.pos.x - camera.pos.x), y = Math.round(this.pos.y - camera.pos.y);
        ctx.save(); ctx.imageSmoothingEnabled = false;
        // grüner Stängel und Blätter
        ctx.fillStyle = '#16843c'; ctx.fillRect(x+17,y+27,9,27);
        ctx.fillStyle = '#39bd4b'; ctx.fillRect(x+5,y+43,17,7); ctx.fillRect(x+22,y+45,16,6);
        // rot-weiß gepunkteter Blütenkopf
        ctx.fillStyle = '#d92828'; ctx.fillRect(x+4,y+3,34,29);
        ctx.fillRect(x+9,y-2,24,7); ctx.fillStyle = '#f6f0d7';
        ctx.fillRect(x+8,y+7,7,7); ctx.fillRect(x+26,y+7,7,7);
        ctx.fillRect(x+15,y+20,7,6);
        // Maul und Zähne
        ctx.fillStyle = '#351b20'; ctx.fillRect(x+10,y+17,24,10);
        ctx.fillStyle = '#fff'; ctx.fillRect(x+13,y+17,5,5); ctx.fillRect(x+25,y+17,5,5);
        ctx.fillRect(x+18,y+23,5,4);
        ctx.restore();
    }
}
