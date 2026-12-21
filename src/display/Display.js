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
        c.imageSmoothingEnabled = true;
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#56b9f4"); sky.addColorStop(.58, "#b8e9ff"); sky.addColorStop(1, "#e5f7df");
        c.fillStyle = sky; c.fillRect(0, 0, w, h);

        // Warmes Sonnenlicht und weiche Wolken
        const glow = c.createRadialGradient(590, 72, 8, 590, 72, 92);
        glow.addColorStop(0, "rgba(255,247,184,.9)"); glow.addColorStop(1, "rgba(255,247,184,0)");
        c.fillStyle = glow; c.fillRect(480, 0, 220, 180);
        c.fillStyle = "#fff8d2"; c.beginPath(); c.arc(590, 72, 28, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 5; i++) {
            const x = ((i * 181 - shift * .14) % (w + 240) + (w + 240)) % (w + 240) - 120;
            const y = 42 + (i % 3) * 27;
            c.fillStyle = "rgba(255,255,255,.82)";
            c.beginPath(); c.ellipse(x, y + 8, 27, 9, 0, 0, Math.PI * 2);
            c.ellipse(x - 13, y + 3, 13, 12, 0, 0, Math.PI * 2);
            c.ellipse(x + 5, y, 17, 15, 0, 0, Math.PI * 2); c.fill();
        }

        // Ferne Berge und sanfte Hügel
        const mountain = (offset, color, speed) => {
            c.fillStyle = color; c.beginPath(); c.moveTo(-30, 310);
            for (let x = -30; x <= w + 40; x += 8) {
                const world = x + shift * speed;
                const y = 244 + Math.sin(world / 82 + offset) * 24 + Math.sin(world / 39 + offset) * 8;
                c.lineTo(x, y);
            }
            c.lineTo(w + 30, 350); c.lineTo(-30, 350); c.closePath(); c.fill();
        };
        mountain(.2, "#a6d9a1", .16);
        mountain(1.7, "#70bf78", .25);
        const hill = (base, color, speed) => {
            c.fillStyle = color; c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w + 4; x += 5) c.lineTo(x, base + Math.sin((x + shift * speed) / 105) * 18 + Math.sin((x + shift * speed) / 51) * 6);
            c.lineTo(w, h); c.closePath(); c.fill();
        };
        hill(292, "#62ad61", .34);
        hill(315, "#3d914d", .48);

        // Mehrere Baumreihen mit runden Laubkronen und Tannen – Parallax-Bewegung
        const tree = (x, ground, scale, kind, palette) => {
            c.save(); c.translate(x, ground); c.scale(scale, scale);
            c.fillStyle = "#765035"; c.fillRect(-5, -42, 10, 44);
            if (kind === 0) {
                c.fillStyle = palette[0];
                c.beginPath(); c.moveTo(0, -112); c.lineTo(-34, -58); c.lineTo(-17, -58);
                c.lineTo(-43, -27); c.lineTo(43, -27); c.lineTo(17, -58); c.lineTo(34, -58); c.closePath(); c.fill();
                c.fillStyle = palette[1]; c.beginPath(); c.moveTo(0, -104); c.lineTo(-9, -78); c.lineTo(3, -78); c.lineTo(-18, -48); c.lineTo(0, -53); c.closePath(); c.fill();
            } else {
                c.fillStyle = palette[0];
                c.beginPath(); c.arc(-18, -66, 25, 0, Math.PI * 2); c.arc(12, -79, 30, 0, Math.PI * 2); c.arc(31, -57, 24, 0, Math.PI * 2); c.arc(0, -48, 29, 0, Math.PI * 2); c.fill();
                c.fillStyle = palette[1];
                c.beginPath(); c.arc(-9, -85, 12, 0, Math.PI * 2); c.arc(20, -64, 13, 0, Math.PI * 2); c.fill();
            }
            c.restore();
        };
        const palettes = [["#2c8050","#4da76a"],["#367f45","#66ad51"],["#276c50","#45966b"],["#478b3e","#75b84e"]];
        for (let layer = 0; layer < 3; layer++) {
            const spacing = [112, 145, 178][layer], speed = [.28, .43, .62][layer], base = [303, 325, 345][layer];
            for (let i = -2; i < 9; i++) {
                const worldIndex = i + Math.floor(shift * speed / spacing);
                const x = ((i * spacing - shift * speed) % (w + spacing) + (w + spacing)) % (w + spacing) - 35;
                const p = palettes[Math.abs(worldIndex * 3 + layer) % palettes.length];
                tree(x, base + (i % 2) * 7, [.62, .78, .92][layer] * (0.9 + (Math.abs(worldIndex) % 3) * .06), (worldIndex + layer) % 3 === 0 ? 0 : 1, p);
            }
        }

        // Kleine Wiesenblüten und Gräser als ruhige Details am Horizont
        for (let i = 0; i < 24; i++) {
            const x = ((i * 47 - shift * .72) % (w + 50) + (w + 50)) % (w + 50) - 20;
            const y = 320 + (i % 3) * 7;
            c.strokeStyle = "#286b3b"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x, y - 5); c.stroke();
            c.fillStyle = i % 2 ? "#fff2a8" : "#f7b7d0"; c.beginPath(); c.arc(x, y - 7, 3.2, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = "#75c96a"; c.fillRect(0, 342, w, 58);
        c.fillStyle = "#b5e98a"; c.fillRect(0, 342, w, 5);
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

