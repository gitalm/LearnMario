import Mario from './objects/Mario';
import Dragon from './objects/Dragon';
import Bullet from './objects/Bullet';
import Koopa from './objects/Koopa';
import MysteryBox from './objects/Mystery_Box';
import TileCollision from './Tile_Collision';
import tilemap from './background_tiles';
import enemySpawns from './enemy_spawns';
import SpawnEnemies from './behaviors/Spawn_Enemies';
import Coin from './objects/Coin';
import GoalDoor from './objects/Goal_Door';
import PiranhaPlant from './objects/PiranhaPlant';
import FallingFlower from './objects/FallingFlower';
import MovingPlatform from './objects/MovingPlatform';
import GhostBoss from './objects/GhostBoss';

export default class Game {
    constructor(height, width){
        this.height = height;
        this.width = width;
        const requestedLevel = Number(new URLSearchParams(window.location.search).get("level"));
        this.level = [1, 2, 3].includes(requestedLevel) ? requestedLevel : 1;
        this.gravity = 20;
        this.objects = new Set();
        this.mario = new Mario();
        try {
            if (this.level === 1) sessionStorage.removeItem("learnmario-total-score");
            else this.mario.score = Number(sessionStorage.getItem("learnmario-total-score") || 0);
        } catch (error) {}
        this.objects.add(this.mario);
        // Die Punktzahl wird zwischen den Leveln übernommen. Jedes neue Level
        // verlangt zusätzlich 500 / 800 / 1100 Punkte ab dem jeweiligen Startstand.
        const additionalTargets = { 1: 500, 2: 500, 3: 500 };
        this.goalDoor = new GoalDoor(216 * 29, 12 * 29, this.mario.score + additionalTargets[this.level]);
        this.goalDoor.requiresBoss = this.level === 3;
        this.objects.add(this.goalDoor);
        this.gameOver = false;
        this.addSpawns()
        
        this.restarting = false;
        this.totalTime = 0;
        this.tileMap = [];
        this.tileSize = 29;
        this.cameraPanelCache = null;
        this.cameraPanelCacheKey = null;
        this.tileCollision = new TileCollision(this.tileMap);
        this.setTilemapLayer = this.setTilemapLayer.bind(this);
        this.cameraView = this.cameraView.bind(this);
        this.restartLevel = this.restartLevel.bind(this);
        this.checkEnemyCollision = this.checkEnemyCollision.bind(this);
        this.checkShellCollision = this.checkShellCollision.bind(this);
        this.setTilemapLayer();
        window.addEventListener("mario-final-test-failed", () => {
            this.goalDoor.testStarted = false;
            this.goalDoor.needsReentry = true;
            this.goalDoor.lockedNoticeShown = false;
        });
        window.addEventListener("mario-final-test-passed", (event) => {
            this.goalDoor.open = true;
            this.goalDoor.testStarted = false;
            // Der bestandene Abschlusstest beendet das Level sofort – kein Rückweg zur Tür.
            this.goalDoor.finish((event.detail && event.detail.mario) || this.mario);
        });
        window.addEventListener("mario-enemy-reward", (event) => {
            const reward = event.detail || {};
            this.objects.add(new Coin(reward.x || 0, reward.y || 0));
        });
    }
    update(deltaTime) {
        this.objects.forEach(object => {
            object.update(deltaTime, this.totalTime, this.objects, this.mario); //updates velocities
            if (object.isStatic) {
                if (object !== this.mario) this.checkEnemyCollision(object);
                return;
            }
            object.frames = (object.frames + 1) % 60;
            object.lastPos.x = object.pos.x;
            object.lastPos.y = object.pos.y;
            object.pos.x += object.vel.x * deltaTime;
            this.tileCollision.checkX(object);

            // Vor jedem vertikalen Physikschritt gilt ein Objekt zunächst als in der Luft.
            // Eine erfolgreiche Bodenkollision setzt isGrounded in checkY() wieder auf true.
            object.isGrounded = false;
            object.vel.y += this.gravity;
            object.pos.y += object.vel.y * deltaTime;
            this.tileCollision.checkY(object);
            if (object !== this.mario) this.checkEnemyCollision(object);
            if (object.lethalShell) this.checkShellCollision(object);
            if (object.collected) this.objects.delete(object);
        })
        this.totalTime += deltaTime;
    }
    checkEnemyCollision(object){
        if (this.mario.overlaps(object)) object.collides(this.mario);
    }
    checkShellCollision(shell){
        this.objects.forEach( object => {
            if (object === this.mario || object === shell) return;
            if (shell.overlaps(object)) object.collidesShell(shell, this.mario);
        })
    }
    addSpawns() {
        const enemies = new Set();
        const levelSpawns = this.level === 1 ? enemySpawns.enemies : this.level === 2 ? [
            {name:"koopa",x:260,y:298,x1Limit:120,x2Limit:500,trigger:0},
            {name:"dragon",x:900,y:285,x1Limit:760,x2Limit:1150,trigger:700},
            {name:"koopa",x:1500,y:298,x1Limit:1400,x2Limit:1800,trigger:1300},
            {name:"dragon",x:2250,y:285,x1Limit:2100,x2Limit:2420,trigger:2000},
            {name:"koopa",x:2900,y:298,x1Limit:2700,x2Limit:3150,trigger:2600},
            {name:"dragon",x:3500,y:285,x1Limit:3380,x2Limit:3780,trigger:3300},
            {name:"koopa",x:4150,y:298,x1Limit:4000,x2Limit:4420,trigger:3900},
            {name:"dragon",x:4800,y:285,x1Limit:4650,x2Limit:5000,trigger:4500}
        ] : [
            {name:"koopa",x:820,y:298,x1Limit:710,x2Limit:1110,trigger:650},
            {name:"dragon",x:2200,y:285,x1Limit:2050,x2Limit:2400,trigger:1950},
            {name:"koopa",x:3050,y:298,x1Limit:2700,x2Limit:3150,trigger:2600},
            {name:"dragon",x:4100,y:227,x1Limit:3980,x2Limit:4250,trigger:3900},
            {name:"koopa",x:4750,y:124,x1Limit:4620,x2Limit:5000,trigger:4500}
        ];
        levelSpawns.forEach(enemy => {
            let newEnemy;
            if (enemy.name === "dragon") {
                newEnemy = new Dragon(enemy.x, enemy.y, enemy.x1Limit, enemy.x2Limit);
            } else if (enemy.name === "bullet") {
                newEnemy = new Bullet(enemy.x, enemy.y);
            } else if (enemy.name === "koopa") {
                newEnemy = new Koopa(enemy.x, enemy.y, enemy.x1Limit, enemy.x2Limit);
            }
            if (!newEnemy) return;
            newEnemy.trigger = enemy.trigger;
            if (this.level === 3 && typeof newEnemy.speed === 'number') newEnemy.speed *= 1.24;
            enemies.add(newEnemy);
        });
        if (this.level >= 2) {
            const plants = this.level === 2
                ? [{x:1740,y:348},{x:3450,y:348},{x:4730,y:348}]
                : [{x:1450,y:348},{x:2840,y:348},{x:3970,y:290},{x:4970,y:174}];
            plants.forEach(({x,y}) => {
                const plant = new PiranhaPlant(x, y);
                plant.trigger = Math.max(0, x - 260);
                enemies.add(plant);
            });
            const flowers = this.level === 2
                ? [{x:2350,trigger:2150},{x:4250,trigger:4050}]
                : [{x:1900,trigger:1700},{x:3350,trigger:3150},{x:4650,trigger:4450},{x:5350,trigger:5150}];
            flowers.forEach(f => enemies.add(new FallingFlower(f.x, 70, f.trigger)));
        }
        if (this.level === 3) {
            const ghost = new GhostBoss(6000, 205, this.goalDoor);
            ghost.trigger = 5750;
            enemies.add(ghost);
            // Zusätzliche Gegner patrouillieren ausschließlich auf tragfähigen Abschnitten.
            const extraSpawns = [
                { name: "dragon", x: 2550, y: 285, x1Limit: 2050, x2Limit: 2450, trigger: 2200 },
                { name: "koopa", x: 4180, y: 240, x1Limit: 3980, x2Limit: 4250, trigger: 3900 }
            ];
            extraSpawns.forEach(enemy => {
                const extraEnemy = enemy.name === "dragon"
                    ? new Dragon(enemy.x, enemy.y, enemy.x1Limit, enemy.x2Limit)
                    : new Koopa(enemy.x, enemy.y, enemy.x1Limit, enemy.x2Limit);
                extraEnemy.trigger = enemy.trigger;
                extraEnemy.speed *= 1.24;
                enemies.add(extraEnemy);
            });
        }
        this.mario.addBehavior(new SpawnEnemies(this.objects,enemies));
    }
    setTilemapLayer() {
        this.cameraPanelCache = null;
        this.cameraPanelCacheKey = null;
        const addTile = (x, y, name, type = "ground", item = "question") => {
            const tile = { name, type, item };
            this.setTile(x, y, tile);
            if (name === "mysteryBox") this.objects.add(new MysteryBox(x, y, tile));
        };
        if (this.level === 2) {
            // Eigenständiger Burgen-Parcours: mehrere kurze Täler, Treppen und schwebende Steinbrücken.
            const groundRuns = [[0,20],[24,18],[46,19],[69,17],[90,21],[115,17],[136,19],[158,18],[179,37]];
            groundRuns.forEach(([start,len]) => {
                for (let x=start; x<start+len; x++) {
                    addTile(x,12,"stoneTop");
                    addTile(x,13,"stoneSoil");
                }
            });
            const platforms = [
                [20,3,9],[22,3,8],[40,4,9],[54,4,7],[66,3,9],
                [83,5,8],[104,4,9],[113,3,7],[130,4,8],
                [150,4,9],[169,4,7],[190,5,9]
            ];
            platforms.forEach(([start,len,y]) => {
                for (let x=start; x<start+len; x++) addTile(x,y,"platformMiddle","floatingPlatform");
            });
            [[8,9],[30,9],[49,8],[74,9],[96,8],[121,9],[143,8],[162,9],[185,8],[207,9],
              [14,8],[42,8],[60,6],[88,7],[108,8],[134,7],[153,8],[173,7],[195,8],[214,8]].forEach(([x,y]) => {
                addTile(x,y,"mysteryBox","box",x%3===0?"heart":"question");
            });
            // Kleine Zwischenstufen geben dem Level einen anderen Rhythmus.
            [[34,10],[59,10],[78,10],[100,10],[126,10],[155,10],[176,10],[198,10]].forEach(([x,y]) => {
                addTile(x,y,"singlePlatform","floatingPlatform");
            });
            [[18,9],[38,8],[72,8],[98,7],[126,7],[147,7],[183,8],[205,8]].forEach(([x,y]) => {
                const tile = {name:"mysteryBox",type:"box",item:"question"};
                this.setTile(x,y,tile);
                this.objects.add(new MysteryBox(x,y,tile));
            });
        } else {
            tilemap.backgrounds.forEach(background => {
                background.ranges.forEach(range => {
                    const [xStart, xLength, yStart, yLength] = range;
                    const xEnd = xStart + xLength;
                    const yEnd = yStart + yLength;
                    for (let x = xStart; x < xEnd; x++) {
                        for (let y = yStart; y < yEnd; y++) {
                            const tile = {
                                name: background.tile,
                                type: background.type,
                                item: background.item || "question"
                            };
                            this.setTile(x, y, tile);
                            if (background.tile === "mysteryBox") {
                                const box = new MysteryBox(x, y, tile);
                                this.objects.add(box);
                            }
                        }
                    }
                });
            });
            if (this.level === 1) {
                [[18,9],[42,8],[68,9],[91,8],[118,9],[145,8]].forEach(([x,y]) => {
                    const tile = {name:"mysteryBox",type:"box",item:"question"};
                    this.setTile(x,y,tile);
                    this.objects.add(new MysteryBox(x,y,tile));
                });
            }
            if (this.level === 3) {
                // Bewegliche Balken überbrücken drei unterschiedlich hohe Schluchten.
                this.objects.add(new MovingPlatform(3600, 3690, 300, 112, 0.62));
                this.objects.add(new MovingPlatform(4290, 4390, 232, 112, 0.78));
                this.objects.add(new MovingPlatform(5200, 5650, 260, 128, 0.48));
                // Zusätzliche Übungsboxen im dritten Level – alle Frageboxen laden
                // sich nach kurzer Zeit wieder auf.
                [[25,9],[62,9],[94,9],[115,4],[166,4],[198,9]].forEach(([x,y]) => {
                    const tile = {name:"mysteryBox",type:"box",item:"question"};
                    this.setTile(x,y,tile);
                    this.objects.add(new MysteryBox(x,y,tile));
                });
            }
        }
    }
    restartLevel(camera){
        if(this.mario.status === "ignoreCollisions" && !this.restarting){
            if (this.mario.hearts <= 0 || this.mario.lives === 0) {
                if (!this.gameOver) {
                    this.gameOver = true;
                    this.mario.vel.x = 0;
                    this.mario.vel.y = 0;
                    window.dispatchEvent(new CustomEvent("mario-game-over", { detail: { mario: this.mario } }));
                }
                return;
            }
            this.restarting = true;
            const game = this;
            setTimeout( () => {
                game.removeEnemies();
                game.mario.lives = 1;
                game.mario.pos.set(0, 250);
                game.mario.invincible.cancel();
                camera.pos.x = 0;

                game.addSpawns()
                this.setTilemapLayer();
                game.restarting = false;

            }, 1500)
        }
    }
    removeEnemies() {
        this.objects.forEach( object => {
            if (object !== this.mario && object !== this.goalDoor) this.objects.delete(object);
        })
    }
    setTile(x, y, tile){
        if(!this.tileMap[x]) this.tileMap[x] = [];
        this.tileMap[x][y] = tile;
    }
    getTile(x,y){
        if(this.tileMap[x]) return this.tileMap[x][y];
    }
    cameraView(camera, backgroundSpriteSheet){
        // center camera on mario
        //scrolling commented out for testing
        this.restartLevel(camera);

        if ( this.mario.pos.x > 300 && this.mario.frame !== "lose") {
            camera.pos.x = this.mario.pos.x - 300;
        }
    
        // Das Kachel-Hintergrundbild bleibt für denselben sichtbaren Spaltenbereich erhalten.
        const columnStart = this.getTileIndex(camera.pos.x);
        const columnEnd = columnStart + this.getTileIndex(camera.width);
        const cacheKey = columnStart + ":" + columnEnd;
        if (!this.cameraPanelCache || this.cameraPanelCacheKey !== cacheKey) {
            const cameraPanel = document.createElement('canvas');
            cameraPanel.width = camera.width + this.tileSize;
            cameraPanel.height = camera.height;
            const panelCtx = cameraPanel.getContext('2d');
            for (let x = columnStart; x <= columnEnd; x++) {
                const column = this.tileMap[x];
                if (column) {
                    column.forEach((tile, y) => {
                        const px=(x-columnStart)*this.tileSize, py=y*this.tileSize;
                        if (tile.name === "stoneTop" || tile.name === "stoneSoil") {
                            panelCtx.fillStyle=tile.name==="stoneTop"?"#8b8798":"#514b63";
                            panelCtx.fillRect(px,py,29,29);
                            panelCtx.strokeStyle="#302b42";panelCtx.lineWidth=2;panelCtx.strokeRect(px+1,py+1,27,27);
                            panelCtx.strokeStyle="#b9afc5";panelCtx.lineWidth=1;
                            panelCtx.beginPath();panelCtx.moveTo(px+2,py+8);panelCtx.lineTo(px+27,py+8);panelCtx.moveTo(px+10,py+2);panelCtx.lineTo(px+10,py+8);panelCtx.moveTo(px+20,py+9);panelCtx.lineTo(px+20,py+28);panelCtx.stroke();
                            if(tile.name==="stoneTop"){panelCtx.fillStyle="#a9a0b0";panelCtx.fillRect(px+2,py+2,25,4);}
                        } else {
                            const spriteName = tile.name === "mysteryBox" ? "transparent" : tile.name;
                            backgroundSpriteSheet.draw(spriteName, panelCtx, px, py);
                        }
                    });
                }
            }
            this.cameraPanelCache = cameraPanel;
            this.cameraPanelCacheKey = cacheKey;
        }
        const cameraPanel = this.cameraPanelCache;
        const marioPosX = this.getTileIndex(this.mario.pos.x) + 1;
        const marioPosY = this.getTileIndex(this.mario.pos.y) + 1;
        let tileName = this.getTile(marioPosX, marioPosY);
        if (tileName) tileName = tileName.name;
        // console.log("x: ", marioPosX, ", y: ", marioPosY, ", tilename: ", tileName);
        //draw camera by pixel for a smooth transition
        return cameraPanel;
    }
    getTileIndex(pos){
        return Math.floor(pos / this.tileSize)
    }
}