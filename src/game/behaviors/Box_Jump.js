import Behavior from './Behavior';

export default class BoxJump extends Behavior {
    constructor() {
        super('boxJump');
        this.duration = 0;
        this.elapsed = 0;
        this.totalDuration = 0.24;
        this.height = 9;
    }
    start() {
        this.elapsed = 0;
        this.duration = this.totalDuration;
    }
    update(box) {
        if (this.duration <= 0) return;
        this.elapsed = Math.min(this.totalDuration, this.elapsed + (window.__learnMarioDelta || 1 / 60));
        const progress = this.elapsed / this.totalDuration;
        box.pos.y = box.originalPos - Math.sin(progress * Math.PI) * this.height;
        this.duration = Math.max(0, this.totalDuration - this.elapsed);
        if (this.duration === 0) {
            box.pos.y = box.originalPos;
            box.setToTile();
        }
    }
}
