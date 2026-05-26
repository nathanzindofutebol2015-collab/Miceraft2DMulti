// ══════════════════════════════════════════════════════
// JOGO PRINCIPAL
// ══════════════════════════════════════════════════════

function initGame() {
    const canvas = document.getElementById('game');
    canvas.oncontextmenu = e => { e.preventDefault(); return false; };
    const ctx = canvas.getContext('2d');

    let cameraX=0, cameraY=0;
    const world=[];
    let entities=[];
    generateWorld(world, entities);

    const player = {
        x:100*TILE, y:500, width:30, height:60,
        vx:0, vy:0, speed:5, jumpPower:-13,
        grounded:false, hp:100, maxHp:100,
        hunger:100, maxHunger:100, facingRight:true
    };
    for(let y=0;y<ROWS;y++) {
        if(world[100][y]!==B.AIR&&world[100][y]!==B.WATER) { player.y=(y-3)*TILE; break; }
    }

    let inventory={};
    Object.values(B).forEach(id => { inventory[id]=0; });
    inventory['stick']=0; inventory['raw_pork']=0; inventory['cooked_pork']=0;
    inventory['iron_ingot']=0; inventory['gold_ingot']=0;

    let equipment={sword:0,pickaxe:0,axe:0,shovel:0};
    const hotbar=['hand','sword','pickaxe','axe','shovel',B.PLANK,B.WORKBENCH,B.FURNACE,'raw_pork','cooked_pork'];
    let selectedSlot=0, showInventory=false;
    let mouse={x:0,y:0,isDown:false,button:-1};
    let miningTarget={x:-1,y:-1,progress:0};
    const keys={w:false,a:false,d:false};
    let dayTime=0;
    const biomeLabel=document.getElementById('biome-label');
    let lastBiome='';
    let mpSendTimer=0;

    // Callback de bloco para multiplayer
    window._mpBlockCallback = (gx, gy, id) => {
        if (world[gx] && gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS) {
            world[gx][gy] = id;
        }
    };

    function isBlockSolid(id) {
        return id!==B.AIR&&id!==B.WATER&&id!==B.LAVA&&id!==B.LEAVES&&
               id!==B.JUNGLE_LEAVES&&id!==B.TORCH&&id!==B.DEAD_SHRUB&&id!==B.CACTUS&&id!==B.SNOW;
    }
    function checkCollision(px,py,width,height) {
        let l=Math.floor(px/TILE),r=Math.floor((px+width-1)/TILE);
        let t=Math.floor(py/TILE),b=Math.floor((py+height-1)/TILE);
        for(let x=l;x<=r;x++) { for(let y=t;y<=b;y++) {
            if(x<0||x>=COLS||y<0||y>=ROWS) return true;
            if(world[x]&&isBlockSolid(world[x][y])) return true;
        }}
        return false;
    }
    function checkInWater(px,py,width,height) {
        let l=Math.floor(px/TILE),r=Math.floor((px+width-1)/TILE);
        let t=Math.floor(py/TILE),b=Math.floor((py+height-1)/TILE);
        for(let x=l;x<=r;x++) { for(let y=t;y<=b;y++) { if(world[x]&&world[x][y]===B.WATER) return true; } }
        return false;
    }

    window.addEventListener('keydown', e => {
        if(e.key==='a'||e.key==='ArrowLeft')  keys.a=true;
        if(e.key==='d'||e.key==='ArrowRight') keys.d=true;
        if(e.key===' '||e.key==='w'||e.key==='ArrowUp') keys.w=true;
        if(e.key.toLowerCase()==='e') { showInventory=!showInventory; mouse.isDown=false; }
        if(!showInventory&&e.key>='1'&&e.key<='9') selectedSlot=parseInt(e.key)-1;
        if(!showInventory&&e.key==='0') selectedSlot=9;
    });
    window.addEventListener('keyup', e => {
        if(e.key==='a'||e.key==='ArrowLeft')  keys.a=false;
        if(e.key==='d'||e.key==='ArrowRight') keys.d=false;
        if(e.key===' '||e.key==='w'||e.key==='ArrowUp') keys.w=false;
    });
    window.addEventListener('wheel', e => {
        if(!showInventory) selectedSlot=(e.deltaY>0)?(selectedSlot+1)%hotbar.length:(selectedSlot-1+hotbar.length)%hotbar.length;
    });

    canvas.addEventListener('mousemove', e => { mouse.x=e.clientX; mouse.y=e.clientY; });
    canvas.addEventListener('mousedown', e => {
        mouse.isDown=true; mouse.button=e.button;
        if(showInventory) handleInventoryClick();
    });
    canvas.addEventListener('mouseup', () => { mouse.isDown=false; miningTarget.progress=0; });

    function handleInventoryClick() {
        let startX=canvas.width/2+20, startY=110;
        for(let i=0;i<RECIPES.length;i++) {
            let r=RECIPES[i], py=startY+i*38;
            if(mouse.x>startX&&mouse.x<startX+340&&mouse.y>py&&mouse.y<py+33) {
                if(canCraftRecipe(r,inventory,world,player)) craftRecipe(r,inventory,equipment);
            }
        }
        mouse.isDown=false;
    }

    function update() {
        if(showInventory) {
            let bx=Math.floor(player.x/TILE);
            let biomeKey=(bx>=0&&bx<COLS)?getBiome(bx):'FOREST';
            return { cameraX, cameraY, biomeKey };
        }
        dayTime=(dayTime+0.00005)%1;
        let inWater=checkInWater(player.x,player.y,player.width,player.height);

        if(keys.d) { player.vx=player.speed*(inWater?0.6:1); player.facingRight=true; }
        else if(keys.a) { player.vx=-player.speed*(inWater?0.6:1); player.facingRight=false; }
        else player.vx=0;

        player.x+=player.vx;
        if(checkCollision(player.x,player.y,player.width,player.height)) player.x-=player.vx;

        let gravity=inWater?0.15:0.6, maxFall=inWater?2:20;
        player.vy+=gravity; player.vy=Math.min(player.vy,maxFall); player.y+=player.vy;
        if(checkCollision(player.x,player.y,player.width,player.height)) {
            if(player.vy>15) player.hp-=(player.vy-15)*2;
            if(player.vy>0) player.grounded=true;
            player.y-=player.vy; player.vy=0;
        } else { player.grounded=false; }

        if(keys.w) {
            if(player.grounded) { player.vy=player.jumpPower; player.hunger-=0.1; }
            else if(inWater&&player.vy>-4) { player.vy-=0.8; }
        }
        if(inWater&&Math.abs(player.vy)>3&&Math.random()<0.3)
            spawnWaterSplash(player.x+15,player.y+player.height);

        player.hunger-=0.002;
        if(player.hunger<0) { player.hunger=0; player.hp-=0.05; }
        else if(player.hunger>80&&player.hp<player.maxHp) player.hp+=0.02;
        player.hp=Math.min(player.hp,player.maxHp);
        player.hunger=Math.max(0,Math.min(player.maxHunger,player.hunger));

        let lx=Math.floor(player.x/TILE),ly=Math.floor(player.y/TILE);
        if(world[lx]&&world[lx][ly]===B.LAVA) player.hp-=2;

        for(let i=entities.length-1;i>=0;i--) {
            let ent=entities[i];
            if(Math.abs(ent.x-player.x)>canvas.width+200) continue;
            ent.vy+=0.6; ent.y+=ent.vy;
            if(checkCollision(ent.x,ent.y,ent.width,ent.height)) { ent.y-=ent.vy; ent.vy=0; }
            ent.x+=ent.vx;
            if(checkCollision(ent.x,ent.y,ent.width,ent.height)) { ent.x-=ent.vx; ent.vx*=-1; }
            if(ent.type==='zombie'||ent.type==='skeleton'||ent.type==='spider') {
                let dx=player.x-ent.x, dist=Math.abs(dx);
                if(dist<300) {
                    ent.vx=dx>0?Math.min(1.2,ent.vx+0.05):Math.max(-1.2,ent.vx-0.05);
                    if(dist<35&&Math.abs(player.y-ent.y)<60) {
                        player.hp-=(ent.type==='spider'?0.3:0.5); ent.vx*=-1;
                        player.vx=dx>0?-8:8;
                    }
                } else { if(Math.random()<0.01) ent.vx*=-1; }
            } else { if(Math.random()<0.008) ent.vx*=-1; }
            if(ent.hp<=0) {
                if(ent.type==='pig') inventory['raw_pork']=(inventory['raw_pork']||0)+1+Math.floor(Math.random()*2);
                if(ent.type==='zombie') inventory[B.DIRT]=(inventory[B.DIRT]||0)+1;
                if(ent.type==='skeleton') inventory[B.STONE]=(inventory[B.STONE]||0)+1;
                spawnHitParticles(ent.x,ent.y,ent.color);
                entities.splice(i,1);
            }
        }

        let gx=Math.floor((mouse.x+cameraX)/TILE);
        let gy=Math.floor((mouse.y+cameraY)/TILE);
        let selectedItem=hotbar[selectedSlot];
        let dist2=Math.hypot(player.x+15-(gx*TILE+20), player.y+30-(gy*TILE+20));

        if(mouse.isDown&&dist2<TILE*5&&gx>=0&&gx<COLS&&gy>=0&&gy<ROWS) {
            if(mouse.button===0) {
                let hitEntity=false;
                for(let ent of entities) {
                    let ex=mouse.x+cameraX,ey=mouse.y+cameraY;
                    if(ex>ent.x&&ex<ent.x+ent.width&&ey>ent.y&&ey<ent.y+ent.height) {
                        let dano=(selectedItem==='sword'&&equipment['sword']>0)?12*equipment['sword']:2;
                        ent.hp-=dano; spawnHitParticles(ent.x+ent.width/2,ent.y+ent.height/2,'#ff4444');
                        hitEntity=true; mouse.isDown=false; ent.vx+=(ent.x>player.x)?5:-5; player.hunger-=0.2; break;
                    }
                }
                if(!hitEntity&&world[gx]&&world[gx][gy]!==B.AIR) {
                    let blockId=world[gx][gy];
                    let stats=BLOCK_STATS[blockId]||{hp:50,tool:'hand'};
                    if(stats.tool==='none') { mouse.isDown=false; return { cameraX, cameraY, biomeKey: lastBiome }; }
                    if(miningTarget.x!==gx||miningTarget.y!==gy) miningTarget={x:gx,y:gy,progress:0};
                    let mineSpeed=1, toolMatch=(selectedItem===stats.tool||stats.tool==='hand');
                    if(toolMatch&&equipment[selectedItem]>0) mineSpeed=3*equipment[selectedItem];
                    else if(toolMatch) mineSpeed=1.5;
                    miningTarget.progress+=mineSpeed;
                    if(miningTarget.progress>=stats.hp) {
                        let drop=stats.drop||blockId;
                        inventory[drop]=(inventory[drop]||0)+1;
                        spawnBreakParticles(blockId,gx,gy);
                        world[gx][gy]=B.AIR;
                        if(MP.mode!=='solo') MP.sendBlock(gx,gy,B.AIR);
                        miningTarget.progress=0; player.hunger-=0.1;
                    }
                }
            } else if(mouse.button===2) {
                if(selectedItem==='raw_pork'&&(inventory['raw_pork']||0)>0) {
                    player.hunger=Math.min(player.maxHunger,player.hunger+15); inventory['raw_pork']--; mouse.isDown=false;
                } else if(selectedItem==='cooked_pork'&&(inventory['cooked_pork']||0)>0) {
                    player.hunger=Math.min(player.maxHunger,player.hunger+40); player.hp=Math.min(player.maxHp,player.hp+10); inventory['cooked_pork']--; mouse.isDown=false;
                } else if(world[gx]&&world[gx][gy]===B.AIR&&typeof selectedItem==='number'&&(inventory[selectedItem]||0)>0) {
                    if(!checkCollision(player.x,player.y,player.width,player.height)) {
                        world[gx][gy]=selectedItem; inventory[selectedItem]--;
                        if(MP.mode!=='solo') MP.sendBlock(gx,gy,selectedItem);
                        mouse.isDown=false;
                    }
                }
            }
        } else if(!mouse.isDown) { miningTarget.progress=0; }

        cameraX=Math.max(0,Math.min(player.x-canvas.width/2, COLS*TILE-canvas.width));
        cameraY=Math.max(0,Math.min(player.y-canvas.height/2, ROWS*TILE-canvas.height));

        let bx=Math.floor(player.x/TILE);
        let biomeKey=(bx>=0&&bx<COLS)?getBiome(bx):'FOREST';
        if(biomeKey!==lastBiome) { lastBiome=biomeKey; biomeLabel.textContent=BIOMES[biomeKey]?.name||biomeKey; }

        if(MP.mode!=='solo') {
            mpSendTimer++;
            if(mpSendTimer%6===0) { MP.sendPos(player); mpSendTimer=0; }
        }

        updateParticles();
        return { cameraX, cameraY, biomeKey };
    }

    function draw() {
        let result=update();
        if(!result) { return; }
        if(player.hp<=0) {
            ctx.fillStyle='rgba(180,0,0,0.85)'; ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle='white'; ctx.font='bold 60px Courier New'; ctx.textAlign='center';
            ctx.fillText('VOCÊ MORREU',canvas.width/2,canvas.height/2);
            ctx.font='22px Courier New';
            ctx.fillText('Recarregue a página para renascer',canvas.width/2,canvas.height/2+50);
            ctx.textAlign='left'; return;
        }

        let { biomeKey }=result;
        let biome=BIOMES[biomeKey]||BIOMES.FOREST;

        let nightFactor=Math.max(0,Math.sin(dayTime*Math.PI*2-Math.PI/2));
        let skyR=Math.floor(135-nightFactor*120), skyG=Math.floor(206-nightFactor*190), skyB=Math.floor(235-nightFactor*215);
        if(biomeKey==='DESERT') { skyR=Math.min(255,skyR+40); skyG=Math.min(255,skyG+20); }
        if(biomeKey==='TUNDRA') { skyR=Math.max(0,skyR-20); skyB=Math.min(255,skyB+20); }

        let grad=ctx.createLinearGradient(0,0,0,canvas.height*0.6);
        grad.addColorStop(0,`rgb(${skyR},${skyG},${skyB})`);
        grad.addColorStop(1,`rgb(${Math.min(255,skyR+40)},${Math.min(255,skyG+30)},${Math.min(255,skyB+20)})`);
        ctx.fillStyle=grad; ctx.fillRect(0,0,canvas.width,canvas.height);

        if(nightFactor>0.5) {
            ctx.fillStyle=`rgba(255,255,255,${(nightFactor-0.5)*2*0.8})`;
            for(let s=0;s<80;s++) {
                let sx=(s*137.5+13)%canvas.width, sy=(s*97.3+7)%(canvas.height*0.5);
                let ss=1+(s%3===0?1.5:0.8); ctx.fillRect(sx,sy,ss,ss);
            }
        }
        {
            let sunAngle=dayTime*Math.PI*2;
            let sunX=canvas.width*0.5+Math.cos(sunAngle-Math.PI/2)*canvas.width*0.4;
            let sunY=canvas.height*0.25+Math.sin(sunAngle-Math.PI/2)*canvas.height*0.35;
            let isNight=nightFactor>0.5;
            ctx.beginPath(); ctx.arc(sunX,sunY,isNight?14:22,0,Math.PI*2);
            ctx.fillStyle=isNight?'#e0e8ff':'#ffe066'; ctx.fill();
            if(!isNight) { ctx.strokeStyle='rgba(255,220,0,0.4)'; ctx.lineWidth=6; ctx.stroke(); ctx.lineWidth=1; }
        }
        if(biome.fog) { ctx.fillStyle=biome.fog; ctx.fillRect(0,0,canvas.width,canvas.height); }

        let startTX=Math.max(0,Math.floor(cameraX/TILE)), endTX=Math.min(COLS,Math.ceil((cameraX+canvas.width)/TILE)+1);
        let startTY=Math.max(0,Math.floor(cameraY/TILE)), endTY=Math.min(ROWS,Math.ceil((cameraY+canvas.height)/TILE)+1);
        let worldDark=nightFactor>0.5?`rgba(0,0,40,${(nightFactor-0.5)*0.7})`:null;

        for(let tx=startTX;tx<endTX;tx++) {
            for(let ty=startTY;ty<endTY;ty++) {
                let id=world[tx][ty]; if(id===B.AIR) continue;
                let bx=tx*TILE-cameraX, by=ty*TILE-cameraY;
                drawBlock(ctx,id,bx,by);
                if(miningTarget.x===tx&&miningTarget.y===ty&&miningTarget.progress>0)
                    drawMiningOverlay(ctx,tx,ty,miningTarget.progress,id,cameraX,cameraY);
            }
        }

        if(worldDark) { ctx.fillStyle=worldDark; ctx.fillRect(0,0,canvas.width,canvas.height); }

        // Entidades
        for(let ent of entities) {
            if(Math.abs(ent.x-player.x)>canvas.width+100) continue;
            let ex=ent.x-cameraX, ey=ent.y-cameraY;
            ctx.fillStyle=ent.color; ctx.fillRect(ex,ey,ent.width,ent.height);
            ctx.fillStyle='#000'; ctx.fillRect(ex+6,ey+8,5,5); ctx.fillRect(ex+ent.width-11,ey+8,5,5);
            let hpFrac=ent.hp/ent.maxHp;
            ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(ex,ey-8,ent.width,5);
            ctx.fillStyle=hpFrac>0.5?'#44ff44':hpFrac>0.25?'#ffaa00':'#ff4444'; ctx.fillRect(ex,ey-8,ent.width*hpFrac,5);
        }

        // Outros jogadores (multiplayer)
        if(MP.mode!=='solo') {
            for(let [nick, p] of Object.entries(MP.players)) {
                if(nick===MP.myNick) continue;
                let ex=p.x-cameraX, ey=p.y-cameraY;
                if(Math.abs(p.x-player.x)>canvas.width+100) continue;
                ctx.fillStyle='#1a3f8a'; ctx.fillRect(ex,ey+28,30,32);
                ctx.fillStyle=p.color||'#3a7a3a'; ctx.fillRect(ex,ey+14,30,18);
                ctx.fillStyle='#ffd0a0'; ctx.fillRect(ex,ey,30,16);
                ctx.fillStyle='#000'; ctx.fillRect(ex+18,ey+5,5,5);
                ctx.fillStyle='white'; ctx.font='bold 11px Courier New'; ctx.textAlign='center';
                ctx.fillText(nick, ex+15, ey-6);
                ctx.textAlign='left';
                let hf=(p.hp||100)/100;
                ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(ex,ey-16,30,5);
                ctx.fillStyle='#44ff44'; ctx.fillRect(ex,ey-16,30*hf,5);
            }
        }

        // Player local
        let px=player.x-cameraX, py=player.y-cameraY;
        ctx.fillStyle='#1a3f8a'; ctx.fillRect(px,py+28,player.width,32);
        ctx.fillStyle='#3a7a3a'; ctx.fillRect(px,py+14,player.width,18);
        ctx.fillStyle='#ffd0a0'; ctx.fillRect(px,py,player.width,16);
        ctx.fillStyle='#222';
        if(player.facingRight) ctx.fillRect(px+18,py+5,5,5); else ctx.fillRect(px+7,py+5,5,5);
        if(MP.mode!=='solo') {
            ctx.fillStyle='#ffe066'; ctx.font='bold 11px Courier New'; ctx.textAlign='center';
            ctx.fillText(MP.myNick, px+15, py-6); ctx.textAlign='left';
        }

        drawPlayerHand(ctx,player,hotbar[selectedSlot],equipment,inventory,cameraX,cameraY);
        drawParticles(ctx,cameraX,cameraY);

        if(!showInventory) drawHUD(ctx,canvas,player,hotbar,selectedSlot,inventory,equipment);
        else drawInventoryMenu(ctx,canvas,player,inventory,equipment,mouse,world);

        if(!showInventory) {
            let gx2=Math.floor((mouse.x+cameraX)/TILE)*TILE-cameraX;
            let gy2=Math.floor((mouse.y+cameraY)/TILE)*TILE-cameraY;
            ctx.strokeStyle='rgba(255,255,255,0.6)'; ctx.lineWidth=2;
            ctx.strokeRect(gx2,gy2,TILE,TILE); ctx.lineWidth=1;
        }
        requestAnimationFrame(draw);
    }

    function drawHUD(ctx,canvas,player,hotbar,selectedSlot,inventory,equipment) {
        let cw=canvas.width, ch=canvas.height;
        ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(cw/2-210,ch-105,160,18);
        ctx.fillStyle='#cc2222'; ctx.fillRect(cw/2-210,ch-105,(player.hp/player.maxHp)*160,18);
        ctx.fillStyle='#ff5555'; ctx.fillRect(cw/2-210,ch-105,(player.hp/player.maxHp)*160*0.3,8);
        ctx.fillStyle='white'; ctx.font='11px Courier New';
        ctx.fillText(`❤ ${Math.ceil(player.hp)}/${player.maxHp}`,cw/2-208,ch-112);

        ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(cw/2+50,ch-105,160,18);
        ctx.fillStyle='#7a3800'; ctx.fillRect(cw/2+50,ch-105,(player.hunger/player.maxHunger)*160,18);
        ctx.fillStyle='white'; ctx.fillText(`🍗 ${Math.ceil(player.hunger)}/${player.maxHunger}`,cw/2+52,ch-112);

        let hbCount=hotbar.length, hbW=hbCount*46;
        let hbX=cw/2-hbW/2, hbY=ch-58;
        ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(hbX-3,hbY-3,hbW+6,50);
        for(let i=0;i<hbCount;i++) {
            let item=hotbar[i], ix=hbX+i*46;
            ctx.fillStyle=(i===selectedSlot)?'rgba(255,255,180,0.7)':'rgba(60,60,60,0.7)';
            ctx.fillRect(ix,hbY,42,42);
            ctx.strokeStyle=i===selectedSlot?'#fff':'#444'; ctx.lineWidth=2; ctx.strokeRect(ix,hbY,42,42); ctx.lineWidth=1;
            if(typeof item==='number') {
                ctx.save(); ctx.scale(0.95,0.95); drawBlock(ctx,item,(ix+5)/0.95,(hbY+5)/0.95); ctx.restore();
                let count=inventory[item]||0;
                if(count>0) { ctx.fillStyle='white'; ctx.font='bold 12px Courier New'; ctx.fillText(count,ix+26,hbY+38); }
            } else {
                const icons={hand:'✋',sword:'🗡️',pickaxe:'⛏️',axe:'🪓',shovel:'🪛',raw_pork:'🥩',cooked_pork:'🍖'};
                ctx.globalAlpha=(['sword','pickaxe','axe','shovel'].includes(item)&&equipment[item]===0)?0.3:1;
                ctx.font='22px sans-serif'; ctx.fillText(icons[item]||'?',ix+8,hbY+30); ctx.globalAlpha=1;
                if(item==='raw_pork'||item==='cooked_pork') { ctx.fillStyle='white'; ctx.font='bold 12px Courier New'; ctx.fillText(inventory[item]||0,ix+26,hbY+38); }
            }
            ctx.fillStyle='#aaa'; ctx.font='9px Courier New'; ctx.fillText(i===9?'0':String(i+1),ix+3,hbY+11);
        }
    }

    function drawInventoryMenu(ctx,canvas,player,inventory,equipment,mouse,world) {
        ctx.fillStyle='rgba(0,0,0,0.85)'; ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle='#ffe066'; ctx.font='bold 28px Courier New';
        ctx.fillText('INVENTÁRIO',50,70); ctx.fillText('CRAFTING',canvas.width/2+20,70);

        let iy=100;
        const ITEM_NAMES={
            [B.GRASS]:'Grama',[B.DIRT]:'Terra',[B.STONE]:'Pedra',[B.COAL]:'Carvão',
            [B.IRON]:'Minério de Ferro',[B.DIAMOND]:'Diamante',[B.LOG]:'Tronco',[B.LEAVES]:'Folhas',
            [B.PLANK]:'Tábua',[B.WORKBENCH]:'Bancada',[B.FURNACE]:'Fornalha',
            [B.SAND]:'Areia',[B.CACTUS]:'Cacto',[B.SNOW]:'Neve',[B.ICE]:'Gelo',
            [B.GRAVEL]:'Cascalho',[B.CLAY]:'Argila',[B.JUNGLE_LOG]:'Tronco Selva',
            [B.TORCH]:'Tocha',[B.GLASS]:'Vidro',[B.GOLD]:'Minério de Ouro',[B.LAVA]:'Lava',
            'stick':'Graveto','raw_pork':'Carne Crua','cooked_pork':'Carne Assada',
            'iron_ingot':'Lingote de Ferro','gold_ingot':'Lingote de Ouro'
        };
        for(let key in inventory) {
            if((inventory[key]||0)<=0) continue;
            let name=ITEM_NAMES[key]||String(key);
            ctx.fillStyle='#ddd'; ctx.font='13px Courier New';
            ctx.fillText(`${name}: ${inventory[key]}`,50,iy); iy+=22;
            if(iy>canvas.height-40) break;
        }
        iy+=10;
        ctx.fillStyle='#ffe066'; ctx.font='bold 14px Courier New'; ctx.fillText('Equipamentos:',50,iy); iy+=20;
        const TIER=['','Madeira','Pedra','Ferro','Ouro'];
        for(let tool in equipment) {
            let tier=equipment[tool];
            ctx.fillStyle=tier>0?'#88ff88':'#666'; ctx.font='12px Courier New';
            ctx.fillText(`${tool}: ${tier>0?TIER[tier]:'Mão'}`,50,iy); iy+=18;
        }

        let nearWorkbench=checkNearbyBlock(world,player,B.WORKBENCH);
        let nearFurnace=checkNearbyBlock(world,player,B.FURNACE);
        ctx.font='13px Courier New';
        ctx.fillStyle=nearWorkbench?'#44ff44':'#666'; ctx.fillText('● Bancada',canvas.width/2+canvas.width*0.3,55);
        ctx.fillStyle=nearFurnace?'#ffaa44':'#666'; ctx.fillText('● Fornalha',canvas.width/2+canvas.width*0.3,75);

        let startX=canvas.width/2+20, startY=100;
        for(let i=0;i<RECIPES.length;i++) {
            let r=RECIPES[i], py=startY+i*38;
            let ok=canCraftRecipe(r,inventory,world,player);
            let hovering=mouse.x>startX&&mouse.x<startX+360&&mouse.y>py&&mouse.y<py+33;
            ctx.fillStyle=ok?(hovering?'rgba(0,220,0,0.5)':'rgba(0,160,0,0.25)'):(hovering?'rgba(200,0,0,0.4)':'rgba(120,0,0,0.2)');
            ctx.fillRect(startX,py,360,34);
            ctx.strokeStyle=ok?'#44ff44':'#993333'; ctx.strokeRect(startX,py,360,34);
            ctx.fillStyle=ok?'#eeffee':'#886666'; ctx.font='13px Courier New';
            let costText='';
            for(let mat in r.cost) { let name=ITEM_NAMES[mat]||String(mat); costText+=`${name}×${r.cost[mat]} `; }
            let reqText='';
            if(r.req===B.WORKBENCH) reqText=' [Bancada]';
            if(r.req===B.FURNACE) reqText=' [Fornalha]';
            ctx.fillText(`${r.name}${reqText}`,startX+8,py+14);
            ctx.fillStyle='#aaa'; ctx.font='11px Courier New'; ctx.fillText(`Custo: ${costText}`,startX+8,py+28);
        }
    }

    window.addEventListener('resize', () => { canvas.width=window.innerWidth; canvas.height=window.innerHeight; });
    canvas.width=window.innerWidth; canvas.height=window.innerHeight;

    window.addEventListener('beforeunload', () => { if(MP.mode!=='solo') MP.leave(); });

    requestAnimationFrame(draw);
}
