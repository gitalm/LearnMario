import Controller from './Controller';

export default class GameMain {
    constructor(game, display) {
        this.game = game;
        this.display = display;
        this.pauseStatus = false;
        this.lastLearningX = 0;


        this.animate = this.animate.bind(this);
        this.run = this.run.bind(this);
        this.pause = this.pause.bind(this);
        this.togglePause = this.togglePause.bind(this);

    }
    start() {
        //starting player position
        this.game.mario.pos.set(0, 250);

        // //testing for maping out area
        // this.display.camera.pos.x = 4000;
        this.lastTime = 0;
        this.accumulatedTime = 0;
        // this.display.loadWorld();

        const controller = new Controller(this);
        controller.listenForInput();
        const touchControls = document.querySelector(".input-controls-wrapper");
        touchControls.style.display = "block";
        window.scrollTo(0, document.body.scrollHeight);

        //start fixed timestep of 1/60
        this.deltaTime = 1 / 60;

        this.run();
    }
    togglePause(){
        if (this.pauseStatus) {
            this.run();
        } else {
            this.pause();
        }
    }
    run(){
        this.pauseStatus = false;
        this.id = requestAnimationFrame(this.animate);
    }
    pause(){
        this.pauseStatus = true;
        cancelAnimationFrame(this.id);
    }
    animate(time) {
        // Verhindert lange Aufholschleifen nach Tab-Wechsel oder kurzem Stillstand.
        const elapsed = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.1) : 0;
        this.accumulatedTime = Math.min(this.accumulatedTime + elapsed, this.deltaTime * 5);

        while (this.accumulatedTime >= this.deltaTime) {
            if (!window.__marioQuizPaused) {
                this.game.update(this.deltaTime);
                const mario = this.game.mario;
                if (!mario.quizQuestionPending && mario.pos.x - this.lastLearningX >= 520) {
                    this.lastLearningX = mario.pos.x;
                    window.dispatchEvent(new CustomEvent("mario-quiz-question", { detail: { mario, source: "learning-checkpoint" } }));
                }
            }
            this.accumulatedTime -= this.deltaTime;
        }

        // Zeichnen ist unabhängig von der Anzahl der Physik-Schritte genau einmal pro Frame nötig.
        this.display.drawWorld(this.game);
        this.lastTime = time;

        this.id = requestAnimationFrame(this.animate);
    };

}