import Game from './game/Game.js';
import Display from './display/Display.js';
import GameMain from './Game_Main.js';
import { titleScreenImage, music} from './files';

document.addEventListener("DOMContentLoaded", function () {
    const height = 400;
    const width = 700;

    const canvas = document.getElementById("canvas");
    const game = new Game(height, width); 
    const display = new Display(canvas, height, width);
    display.loadWorld();
    const gameMain = new GameMain(game,display);
    const sound = document.querySelector(".sound");
    const noSound = document.querySelector(".noSound");
    const soundControls = document.querySelector(".sound-controls");
    const expand = document.querySelector(".expand");

    
    sound.addEventListener("click", ()=> {
        music.play();
        gameMain.start();
        soundControls.parentNode.removeChild(soundControls);
    }, { once: true })
    noSound.addEventListener("click", ()=> {        
        gameMain.start();
        soundControls.parentNode.removeChild(soundControls);
    }, { once: true })

    const touchToggle = document.getElementById("touch-controls-toggle");
    const touchMedia = window.matchMedia && window.matchMedia("(pointer: coarse)");
    const updateTouchToggle = () => {
        const enabled = document.body.classList.contains("touch-controls-enabled");
        if (touchToggle) {
            touchToggle.textContent = enabled ? "🎮 Touch: AN" : "🎮 Touch: AUS";
            touchToggle.setAttribute("aria-pressed", String(enabled));
        }
    };
    if (touchMedia && touchMedia.matches) document.body.classList.add("touch-controls-enabled");
    updateTouchToggle();
    if (touchToggle) touchToggle.addEventListener("click", () => {
        document.body.classList.toggle("touch-controls-enabled");
        updateTouchToggle();
    });

    const gameScreen = document.querySelector(".canvasScreen");
    const fullscreenButton = document.querySelector(".expand");

    function updateFullscreenButton() {
        const active = document.fullscreenElement === gameScreen || gameScreen.classList.contains("game-fullscreen");
        fullscreenButton.classList.toggle("fa-compress-arrows-alt", active);
        fullscreenButton.classList.toggle("fa-expand-arrows-alt", !active);
        fullscreenButton.setAttribute("aria-label", active ? "Vollbild verlassen" : "Vollbild");
    }

    fullscreenButton.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement === gameScreen) {
                await document.exitFullscreen();
            } else if (document.fullscreenElement) {
                await document.exitFullscreen();
                if (gameScreen.requestFullscreen) await gameScreen.requestFullscreen();
                else gameScreen.classList.add("game-fullscreen");
            } else if (gameScreen.requestFullscreen) {
                await gameScreen.requestFullscreen();
            } else {
                gameScreen.classList.toggle("game-fullscreen");
            }
        } catch (error) {
            gameScreen.classList.toggle("game-fullscreen");
        }
        updateFullscreenButton();
    });

    document.addEventListener("fullscreenchange", updateFullscreenButton);
    window.addEventListener("resize", updateFullscreenButton);
    titleScreenImage.onload = function () {
        display.ctx.drawImage( titleScreenImage, 100, 10, 500, 200);
    }
});
