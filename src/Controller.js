export default class Controller {
    constructor(gameMain){
        this.gameMain = gameMain;
        this.keyStates = new Map();
        this.keyMap = new Map();
        this.mapLeftMove = this.mapLeftMove.bind(this);
        this.mapRightMove = this.mapRightMove.bind(this);
        this.mapJump = this.mapJump.bind(this);
        this.mapInputResponses();
    }
    mapInputResponses(){
        this.mapJump("Space");
        this.mapJump("KeyW");
        this.mapJump("ArrowUp");
        this.mapJump("touch-input-jump");

        this.mapRightMove("ArrowRight");
        this.mapRightMove("KeyD");
        this.mapRightMove("touch-input-right");

        this.mapLeftMove("ArrowLeft");
        this.mapLeftMove("KeyA");
        this.mapLeftMove("touch-input-left");

        this.mapCrouch("ArrowDown");
        this.mapCrouch("KeyS");
        this.mapCrouch("touch-input-crouch");
    }
    mapRightMove(input) {
        const mario = this.gameMain.game.mario;
        this.map(input, keyState => { mario.walk.rightDirection = keyState; });
    }
    mapLeftMove(input) {
        const mario = this.gameMain.game.mario;
        this.map(input, keyState => { mario.walk.leftDirection = -keyState; });
    }
    mapCrouch(input) {
        const mario = this.gameMain.game.mario;
        this.map(input, keyState => {
            if (keyState === 1) mario.crouch.start(mario);
            else mario.crouch.cancel(mario);
        });
    }
    mapJump(input){
        const mario = this.gameMain.game.mario;
        this.map(input, keyState => {
            if (keyState && mario.vel.y <= 0) {
                if (mario.isGrounded) mario.jump.start();
                mario.isGrounded = false;
            } else {
                mario.jump.cancel();
            }
        });
    }
    map(code, callback) {
        this.keyMap.set(code, callback);
    }
    setInputState(code, keyState, button) {
        if (!this.keyMap.has(code)) return;
        if (button) button.classList.toggle("touch-btn-active", keyState === 1);
        if (this.keyStates.get(code) === keyState) return;
        this.keyStates.set(code, keyState);
        this.keyMap.get(code)(keyState);
    }
    handleEvent(e) {
        if (!this.keyMap.has(e.code)) return;
        e.preventDefault();
        this.setInputState(e.code, e.type === "keydown" ? 1 : 0);
    }
    listenForInput() {
        window.addEventListener("keydown", e => this.handleEvent(e));
        window.addEventListener("keyup", e => this.handleEvent(e));

        // Pointer Events funktionieren mit Touch, Stift und Maus.
        ["touch-input-left", "touch-input-right", "touch-input-jump", "touch-input-crouch", "touch-input-crouch"].forEach(id => {
            const button = document.getElementById(id);
            if (!button) return;

            button.addEventListener("pointerdown", e => {
                e.preventDefault();
                if (button.setPointerCapture) button.setPointerCapture(e.pointerId);
                this.setInputState(id, 1, button);
            });
            const release = e => {
                e.preventDefault();
                this.setInputState(id, 0, button);
            };
            button.addEventListener("pointerup", release);
            button.addEventListener("pointercancel", release);
            button.addEventListener("lostpointercapture", () => {
                this.setInputState(id, 0, button);
            });
            button.addEventListener("contextmenu", e => e.preventDefault());
        });

        // Falls der Browser den Fokus verliert, keine Taste hängen lassen.
        window.addEventListener("blur", () => {
            ["touch-input-left", "touch-input-right", "touch-input-jump",
             "ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space", "KeyW", "ArrowUp", "ArrowDown", "KeyS"]
                .forEach(code => this.setInputState(code, 0));
        });
    }
}
