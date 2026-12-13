import SpriteSheet from "./Sprite_Sheet.js";
import { backgroundImage, marioImage, backgroundFirstLayerImage, enemiesImage, thanksImage, level2BackgroundImage} from "../files";
import Camera from './Camera';
import backgroundSheet1Sprites from './sprites/background_sheet1_sprites';
import marioSheetSprites from './sprites/mario_sprites';
import enemiesSheetSprites from './sprites/enemy_sprites';

export default class Display {
    constructor(canvas, height, width) {
        canvas.height = height;
        canvas.width = width;
        this.camera = new Camera(height, width);
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.height = height;
        this.width = width;
        this.backgroundColor = "#0F5EF1";
        this.spriteSheets = new Map();
        this.loadedSheets = new Set();
        this.loadWorld = this.loadWorld.bind(this);
        
    }

    loadWorld() {
        const spriteSheets = this.spriteSheets;
        const loadedSheets = this.loadedSheets;
        const whenReady = (image, callback) => {
            if (image.complete && image.naturalWidth > 0) callback();
            else image.addEventListener("load", callback, { once: true });
        };
        whenReady(thanksImage, () => {
            const thanksSheet = new SpriteSheet(thanksImage, 600, 400);
            thanksSheet.addSprite("thanks", 0, 0);
            spriteSheets.set("thanks", thanksSheet);
            loadedSheets.add("thanks");
        });
        const loadBackgroundTiles = () => {
            const backgroundSheet = new SpriteSheet(backgroundImage, 29, 29);
            backgroundSheet1Sprites.sprites.forEach(sprite => backgroundSheet.addSprite(sprite.name, sprite.x, sprite.y));
            spriteSheets.set("background", backgroundSheet);
            loadedSheets.add("background");
        };
        const markLoaded = (image, key) => whenReady(image, () => loadedSheets.add(key));
        whenReady(backgroundImage, loadBackgroundTiles);
        markLoaded(backgroundFirstLayerImage, "backgroundLastLayer");
        markLoaded(level2BackgroundImage, "level2Background");   

        whenReady(marioImage, () => {
            marioSheetSprites.marios.forEach(mario => {
                const marioSheet = new SpriteSheet(marioImage, mario.width, mario.height);
                mario.sprites.forEach(sprite => {
                    if (sprite.type === "flip") marioSheet.addSpriteFlipped(sprite.name, sprite.x, sprite.y);
                    else marioSheet.addSprite(sprite.name, sprite.x, sprite.y);
                });
                spriteSheets.set(mario.SpriteSheet, marioSheet);
            });
            loadedSheets.add("mario");
        });

        whenReady(enemiesImage, () => {
            enemiesSheetSprites.enemies.forEach(enemy => {
                const enemySheet = new SpriteSheet(enemiesImage, enemy.width, enemy.height);
                enemy.sprites.forEach(sprite => {
                    if (sprite.type === "flip") enemySheet.addSpriteFlipped(sprite.name, sprite.x, sprite.y);
                    else enemySheet.addSprite(sprite.name, sprite.x, sprite.y);
                });
                spriteSheets.set(enemy.SpriteSheet, enemySheet);
            });
            loadedSheets.add("enemies");
        });
    }



    drawWorld(game){
        if (this.finishedLoading()) {
            // Strikte Zuordnung: Level 1 = unveränderte v0-Kulisse,
            // Level 2 = Burgruine, Level 3 = Naturwelt.
            if (Number(game.level) === 2) {
                const bgWidth = 800, offset = -(this.camera.pos.x / 4.6 % bgWidth);
                this.ctx.imageSmoothingEnabled = false;
                this.ctx.drawImage(level2BackgroundImage, offset, 0, bgWidth, 457);
                this.ctx.drawImage(level2BackgroundImage, offset + bgWidth, 0, bgWidth, 457);
                this.ctx.imageSmoothingEnabled = true;
            } else if (Number(game.level) === 3) {
                this.drawForestBackdrop();
            } else {
                // Genau der Zeichenaufruf aus dem ursprünglichen v0-Stand.
                this.ctx.drawImage(backgroundFirstLayerImage, -this.camera.pos.x / 4.6, 0);
            }
            const backgroundSheet = this.spriteSheets.get("background");

            // only draw the tiles that the camera is viewing
            const cameraPanel = game.cameraView(this.camera, backgroundSheet);
            this.ctx.drawImage(cameraPanel, -this.camera.pos.x % 29, 0);
            
            if (game.level === 1 && game.mario.pos.x > 5000)
                this.spriteSheets.get("thanks").draw("thanks", this.ctx, 5900 - this.camera.pos.x, 0 - this.camera.pos.y);
            game.objects.forEach(object => object.draw(this.ctx, this.spriteSheets, this.camera));
            const mario = game.mario;
            this.ctx.save(); this.ctx.font = "bold 13px Arial"; this.ctx.textBaseline = "top";
            this.ctx.fillStyle = "rgba(12, 20, 38, 0.72)"; this.ctx.fillRect(8, 8, 270, 27);
            this.ctx.fillStyle = "#fff"; this.ctx.fillText("♥ " + mario.hearts + "    🟡 " + mario.coins + "    ⭐ " + mario.score + " / " + game.goalDoor.requiredScore, 16, 15); this.ctx.restore();
            
        }
    }
    drawForestBackdrop() {
        const c = this.ctx, w = this.width, h = this.height, shift = this.camera.pos.x / 4.6;
        c.save();
        c.imageSmoothingEnabled = false;
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#58c9ff"); sky.addColorStop(1, "#d8f6ff");
        c.fillStyle = sky; c.fillRect(0, 0, w, h);
        c.fillStyle = "#fff"; 
        for (let i = 0; i < 5; i++) {
            const x = ((i * 190 - shift * .16) % (w + 220) + (w + 220)) % (w + 220) - 110;
            c.fillRect(x, 58 + (i % 2) * 28, 54, 12); c.fillRect(x + 12, 46 + (i % 2) * 28, 32, 12);
        }
        const hill = (y, color, speed, step) => {
            c.fillStyle = color; c.beginPath(); c.moveTo(-20, h);
            for (let x = -20; x <= w + step; x += step) {
                const px = x - (shift * speed % step);
                c.lineTo(px, y + Math.sin((x + shift * speed) / 95) * 22);
            }
            c.lineTo(w + 20, h); c.closePath(); c.fill();
        };
        hill(245, "#8bd65d", .18, 24); hill(285, "#42a94b", .3, 26);
        c.fillStyle = "#277d3d";
        for (let i = 0; i < 13; i++) {
            const x = ((i * 83 - shift * .52) % (w + 100) + (w + 100)) % (w + 100) - 50;
            const y = 245 + (i % 3) * 27;
            c.fillRect(x - 5, y + 20, 10, 52);
            c.fillRect(x - 22, y - 2, 44, 36); c.fillRect(x - 14, y - 14, 28, 12);
            c.fillStyle = "#59bd50"; c.fillRect(x - 15, y + 3, 30, 12); c.fillStyle = "#277d3d";
        }
        c.fillStyle = "#5fc2ee"; c.fillRect(0, 328, w, 44);
        c.fillStyle = "#a8edff"; c.fillRect(0, 328, w, 5);
        c.restore();
    }

    drawCastleBackdrop() {
        const c=this.ctx,w=this.width,h=this.height,shift=this.camera.pos.x/4.6;
        const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#39235f");sky.addColorStop(.55,"#e85b58");sky.addColorStop(1,"#ffb45c");
        c.fillStyle=sky;c.fillRect(0,0,w,h);c.fillStyle="#ffd36a";c.beginPath();c.arc(130-shift*.25,112,42,0,Math.PI*2);c.fill();
        const mountain=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>{const px=x-shift*.18;if(i===0)c.moveTo(px,y);else c.lineTo(px,y);});c.closePath();c.fill();};
        mountain([[-80,270],[70,125],[180,240],[310,100],[470,260],[620,145],[780,280],[850,400],[-80,400]],"#704c91");
        mountain([[-60,310],[100,205],[220,285],[390,175],[550,300],[710,190],[850,310],[850,400],[-60,400]],"#392b61");
        c.fillStyle="#172b3b";
        for(let i=0;i<16;i++){const x=((i*73-shift*.55)%900+900)%900-80,y=270+(i%3)*18;c.fillRect(x-4,y,8,90);c.beginPath();c.moveTo(x,y-38);c.lineTo(x-23,y+8);c.lineTo(x+23,y+8);c.fill();}
        const bx=560-shift*.35;c.fillStyle="#352747";c.fillRect(bx,150,150,135);c.fillRect(bx-18,135,42,32);c.fillRect(bx+120,128,42,39);
        c.fillStyle="#59416f";c.fillRect(bx+8,160,134,115);c.fillStyle="#ffbf68";
        [[bx+25,185],[bx+70,185],[bx+115,185],[bx+68,232]].forEach(([x,y])=>c.fillRect(x,y,12,22));
    }

    finishedLoading(){ 
        return this.loadedSheets.has("background") && this.loadedSheets.has("backgroundLastLayer") && this.loadedSheets.has("mario") && this.loadedSheets.has("enemies") && this.loadedSheets.has("thanks") && this.loadedSheets.has("level2Background") 
    }

}

