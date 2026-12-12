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
            {name:"koopa",x:520,y:300,x1Limit:350,x2Limit:900,trigger:0},
            {name:"dragon",x:1050,y:190,x1Limit:900,x2Limit:1450,trigger:700},
            {name:"bullet",x:1550,y:70,trigger:1250},
            {name:"koopa",x:2100,y:170,x1Limit:1900,x2Limit:2500,trigger:1700},
            {name:"dragon",x:2850,y:150,x1Limit:2650,x2Limit:3150,trigger:2400},
            {name:"bullet",x:3450,y:40,trigger:3100},
            {name:"koopa",x:4050,y:100,x1Limit:3850,x2Limit:4450,trigger:3650},
            {name:"dragon",x:4750,y:160,x1Limit:4550,x2Limit:5100,trigger:4300},
            {name:"bullet",x:5250,y:20,trigger:4900},
            {name:"koopa",x:5700,y:80,x1Limit:5500,x2Limit:6100,trigger:5300}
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
            for (let x = 0; x < 222; x++) {
                const gap = [[38,42],[91,96],[143,148],[187,191]].some(([a,b]) => x >= a && x <= b);
                if (!gap) {
                    this.setTile(x,12,{name:"stoneTop",type:"ground"});
                    this.setTile(x,13,{name:"stoneSoil",type:"ground"});
                }
            }
            [[18,9,7],[30,7,5],[54,9,8],[73,7,6],[103,9,8],[121,6,6],[151,9,8],[169,7,6],[196,9,8]].forEach(([x,y,len])=>{
                for(let i=0;i<len;i++) this.setTile(x+i,y,{name:"stoneTop",type:"ground"});
                for(let i=0;i<len;i++) this.setTile(x+i,y+1,{name:"stoneSoil",type:"ground"});
            });
            [[15,8],[49,8],[68,6],[99,8],[117,5],[147,8],[165,6],[192,8],[207,8]].forEach(([x,y])=>{
                const tile={name:"mysteryBox",type:"box",item:"question"};
                this.setTile(x,y,tile);this.objects.add(new MysteryBox(x,y,tile));
            });
            [[34,6],[85,6],[137,6],[181,6]].forEach(([x,y])=>{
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