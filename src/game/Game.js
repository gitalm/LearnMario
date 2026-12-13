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

export default class Game {
    constructor(height, width){
        this.height = height;
        this.width = width;
        this.level = new URLSearchParams(window.location.search).get("level") === "2" ? 2 : 1;
        this.gravity = 20;
        this.objects = new Set();
        this.mario = new Mario();
        this.objects.add(this.mario);
        this.goalDoor = new GoalDoor(216 * 29, 12 * 29, this.level === 2 ? 800 : 500);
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
        let newEnemy;
        const levelTwoEnemies = [
            // Alle Laufgegner starten direkt auf einem tragfähigen Bodenabschnitt.
            {name:"koopa",x:620,y:298,x1Limit:480,x2Limit:850,trigger:250},
            {name:"dragon",x:1320,y:285,x1Limit:1180,x2Limit:1580,trigger:950},
            {name:"koopa",x:2050,y:298,x1Limit:1900,x2Limit:2350,trigger:1700},
            {name:"dragon",x:2920,y:285,x1Limit:2750,x2Limit:3150,trigger:2550},
            {name:"koopa",x:4050,y:298,x1Limit:3900,x2Limit:4350,trigger:3650},
            {name:"dragon",x:5200,y:285,x1Limit:5050,x2Limit:5500,trigger:4750},
            {name:"bullet",x:1750,y:115,trigger:1450},
            {name:"bullet",x:3500,y:90,trigger:3200},
            {name:"bullet",x:4850,y:100,trigger:4550}
        ];
        (this.level === 2 ? levelTwoEnemies : enemySpawns.enemies).forEach( enemy => {
            if (enemy.name === "dragon") {
                newEnemy = new Dragon(
                    enemy.x, enemy.y,  //initial spawn
                    enemy.x1Limit, enemy.x2Limit // walk path
                );
            } else if ( enemy.name === "bullet") {
                newEnemy = new Bullet(
                    enemy.x, enemy.y //initial spawn
                );
            } else if ( enemy.name === "koopa") {
                newEnemy = new Koopa(
                    enemy.x, enemy.y,  //initial spawn
                    enemy.x1Limit, enemy.x2Limit // walk path
                );
            }
            newEnemy.trigger = enemy.trigger;
            enemies.add(newEnemy);
        })
        this.mario.addBehavior(new SpawnEnemies(this.objects,enemies));

    }
    setTilemapLayer() {
        this.cameraPanelCache = null;
        this.cameraPanelCacheKey = null;
        if (this.level === 2) {
            // Durchgehende, gut lesbare Laufstrecke mit kurzen, überspringbaren Lücken.
            for (let x = 0; x < 222; x++) {
                const gap = [[43,45],[96,98],[150,152],[194,196]].some(([a,b]) => x >= a && x <= b);
                if (!gap) {
                    this.setTile(x,12,{name:"stoneTop",type:"ground"});
                    this.setTile(x,13,{name:"stoneSoil",type:"ground"});
                }
            }
            // Stufen und erhöhte Wege: Sprünge bleiben innerhalb der Sprunghöhe.
            const platforms = [
                [17,9,8],[29,7,7],
                [53,9,8],[68,7,7],
                [103,9,8],[118,7,7],
                [153,9,8],[168,7,7],
                [191,9,8],[205,7,7]
            ];
            platforms.forEach(([x,y,len])=>{
                for(let i=0;i<len;i++) this.setTile(x+i,y,{name:"stoneTop",type:"ground"});
                for(let i=0;i<len;i++) this.setTile(x+i,y+1,{name:"stoneSoil",type:"ground"});
            });
            // Jede Fragebox liegt direkt über einem erreichbaren Podest oder Laufweg.
            [[20,6],[32,4],[56,6],[71,4],[106,6],[121,4],[156,6],[171,4],[194,6],[208,4]].forEach(([x,y])=>{
                const tile={name:"mysteryBox",type:"box",item:"question"};
                this.setTile(x,y,tile);this.objects.add(new MysteryBox(x,y,tile));
            });
            [[40,9],[88,9],[139,9],[181,9]].forEach(([x,y])=>{
                const tile={name:"mysteryBox",type:"box",item:"heart"};
                this.setTile(x,y,tile);this.objects.add(new MysteryBox(x,y,tile));
            });
            this.cameraPanelCache=null;this.cameraPanelCacheKey=null;
            return;
        }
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
                        this.setTile(x, y, tile)
                        if (background.tile === "mysteryBox") {
                            const box = new MysteryBox(x, y, tile);
                            this.objects.add(box);
                        }
                    }
                }
            });
        });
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