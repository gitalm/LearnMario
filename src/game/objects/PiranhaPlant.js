import GameObject from './Game_Object';
import { mushroomMarioHitSound, music } from '../../files';

// Klassische Piranha-Pflanze: taucht periodisch aus dem Boden auf.
export default class PiranhaPlant extends GameObject {
    constructor(x, groundY) {
        super();
        this.pos.set(x, groundY - 36);
        this.width = 40;
        this.height = 36;
        this.isStatic = true;
        this.baseY = groundY - 36;
        this.phase = Math.random() * Math.PI * 2;
    }
    update(deltaTime, totalTime) {
        this.frame = this.animationFrame(["plant1","plant2","plant3","plant4"], totalTime, 0.22);
        // Die Pflanze bleibt immer sichtbar über der Oberfläche. Nur kurz duckt
        // sie sich ab und zu weg und schnellt dann wieder nach oben.
        const cycle = (totalTime + this.phase) % 4.2;
        let retract = 0;
        if (cycle < 0.48) retract = 12 * (cycle / 0.48);
        else if (cycle < 0.72) retract = 12 * (1 - (cycle - 0.48) / 0.24);
        this.pos.y = this.baseY + retract;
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
            const frameIndex = ["plant1","plant2","plant3","plant4"].indexOf(this.frame || "plant1");
            // Vollständiger Ausschnitt direkt aus dem Originalatlas.
            if (sheet.image) ctx.drawImage(sheet.image, 164 + Math.max(0, frameIndex) * 41, 493, 40, 36, this.pos.x - camera.pos.x, this.pos.y - camera.pos.y, 40, 36);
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
