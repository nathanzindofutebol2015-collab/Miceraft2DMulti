// ══════════════════════════════════════════════════════
// RENDERER
// ══════════════════════════════════════════════════════

function drawBlock(ctx, id, x, y) {
    const color = BLOCK_COLORS[id] || '#888';
    ctx.fillStyle = color;

    if (id===B.WATER) {
        ctx.fillStyle='rgba(30,144,255,0.65)'; ctx.fillRect(x,y,TILE,TILE);
        let t=Date.now()*0.002; ctx.fillStyle='rgba(80,180,255,0.3)';
        for(let wx=0;wx<TILE;wx+=8){ let wh=3+Math.sin(t+wx*0.3)*2; ctx.fillRect(x+wx,y+2,6,wh); }
        return;
    }
    if (id===B.LAVA) {
        let t=Date.now()*0.003; ctx.fillStyle='#ff4500'; ctx.fillRect(x,y,TILE,TILE);
        ctx.fillStyle='#ff8800';
        for(let lx=0;lx<TILE;lx+=10){ let lh=5+Math.sin(t+lx*0.4)*4; ctx.fillRect(x+lx,y,8,lh); }
        ctx.fillStyle='#ffcc00'; ctx.fillRect(x+5,y+5,4,4); return;
    }

    ctx.fillRect(x,y,TILE,TILE);
    ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.fillRect(x,y+TILE-4,TILE,4); ctx.fillRect(x+TILE-4,y,4,TILE);
    ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(x,y,TILE,4); ctx.fillRect(x,y,4,TILE);

    switch(id) {
        case B.GRASS:
            ctx.fillStyle='#3a7a26';
            for(let gx=4;gx<TILE-4;gx+=5) ctx.fillRect(x+gx,y,3,4);
            break;
        case B.SNOW_GRASS:
            ctx.fillStyle='#ffffff';
            for(let gx=4;gx<TILE-4;gx+=5) ctx.fillRect(x+gx,y,3,5);
            break;
        case B.SNOW:
            ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.fillRect(x+4,y+6,TILE-8,4);
            break;
        case B.ICE:
            ctx.fillStyle='rgba(180,230,255,0.5)'; ctx.fillRect(x+4,y+4,10,10); ctx.fillRect(x+22,y+18,8,8);
            break;
        case B.COAL: case B.IRON: case B.GOLD: case B.DIAMOND: {
            const dc={[B.COAL]:'#111',[B.IRON]:'#f5dcb3',[B.GOLD]:'#fff200',[B.DIAMOND]:'#a2f2ff'}[id];
            ctx.fillStyle=dc; ctx.fillRect(x+8,y+8,8,8); ctx.fillRect(x+24,y+20,6,6); ctx.fillRect(x+10,y+26,6,6);
            break;
        }
        case B.LOG: case B.JUNGLE_LOG:
            ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(x+6,y,4,TILE); ctx.fillRect(x+TILE-10,y,4,TILE);
            ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(x+12,y,16,TILE);
            break;
        case B.LEAVES: case B.JUNGLE_LEAVES:
            ctx.fillStyle='rgba(0,0,0,0.15)'; ctx.fillRect(x+4,y+4,8,8); ctx.fillRect(x+20,y+14,8,8); ctx.fillRect(x+8,y+24,8,8);
            ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(x+14,y+4,6,6);
            break;
        case B.PLANK:
            ctx.fillStyle='rgba(0,0,0,0.15)'; ctx.fillRect(x,y+13,TILE,2); ctx.fillRect(x,y+25,TILE,2); ctx.fillRect(x+20,y,2,TILE);
            break;
        case B.SAND:
            ctx.fillStyle='rgba(0,0,0,0.06)';
            for(let i=0;i<6;i++) ctx.fillRect(x+(i*7)%TILE,y+(i*11)%TILE,3,3);
            break;
        case B.CACTUS:
            ctx.fillStyle='#2d5c33'; ctx.fillRect(x+14,y,12,TILE);
            ctx.fillStyle='#3a7d44'; ctx.fillRect(x+6,y+10,8,6); ctx.fillRect(x+TILE-14,y+20,8,6);
            break;
        case B.WORKBENCH:
            ctx.fillStyle='#6b4226'; ctx.fillRect(x,y,TILE,10);
            ctx.fillStyle='#a0522d'; ctx.fillRect(x+5,y+14,10,10); ctx.fillRect(x+22,y+14,10,10);
            break;
        case B.FURNACE:
            ctx.fillStyle='#333'; ctx.fillRect(x+8,y+6,TILE-16,14);
            ctx.fillStyle='#ff4500'; ctx.fillRect(x+10,y+24,TILE-20,8);
            ctx.fillStyle='#ff8800'; ctx.fillRect(x+14,y+26,4,4);
            break;
        case B.TORCH:
            ctx.fillStyle='#8b5c00'; ctx.fillRect(x+17,y+12,6,22);
            ctx.fillStyle='#ffcc00'; ctx.fillRect(x+15,y+6,10,10);
            ctx.fillStyle='#ffffff'; ctx.fillRect(x+18,y+7,4,5);
            break;
        case B.GLASS:
            ctx.fillStyle='rgba(200,230,255,0.4)'; ctx.fillRect(x+4,y+4,TILE-8,TILE-8);
            ctx.strokeStyle='rgba(180,220,255,0.6)'; ctx.strokeRect(x+4,y+4,TILE-8,TILE-8);
            break;
        case B.CLAY:
            ctx.fillStyle='rgba(0,0,0,0.1)'; ctx.fillRect(x+4,y+4,12,12); ctx.fillRect(x+22,y+20,12,12);
            break;
        case B.DEAD_SHRUB:
            ctx.fillStyle='#7a5a2a'; ctx.fillRect(x+18,y+10,4,28); ctx.fillRect(x+8,y+16,24,4);
            ctx.fillRect(x+10,y+12,4,8); ctx.fillRect(x+26,y+12,4,8);
            break;
        case B.GRAVEL:
            ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.fillRect(x+6,y+8,10,10); ctx.fillRect(x+22,y+18,8,8);
            ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(x+10,y+26,8,6);
            break;
        case B.STONE:
            ctx.fillStyle='rgba(0,0,0,0.08)'; ctx.fillRect(x+8,y+10,14,14);
            break;
    }
}

function drawMiningOverlay(ctx, gx, gy, progress, blockId, cameraX, cameraY) {
    let hp=(BLOCK_STATS[blockId]?BLOCK_STATS[blockId].hp:50);
    let frac=progress/hp; if(frac<=0) return;
    let bx=gx*TILE-cameraX, by=gy*TILE-cameraY;
    ctx.fillStyle=`rgba(0,0,0,${frac*0.7})`; ctx.fillRect(bx,by,TILE,TILE);
    ctx.strokeStyle=`rgba(0,0,0,${frac})`; ctx.lineWidth=2; ctx.beginPath();
    let steps=Math.floor(frac*5);
    for(let i=0;i<=steps;i++) { ctx.moveTo(bx+5+i*6,by+5); ctx.lineTo(bx+5+i*6+8,by+TILE-5); }
    ctx.stroke(); ctx.lineWidth=1;
    ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(bx,by+TILE+2,TILE,5);
    ctx.fillStyle=frac>0.6?'#ff4400':'#ffcc00'; ctx.fillRect(bx,by+TILE+2,TILE*frac,5);
}

function drawPlayerHand(ctx, player, selectedItem, equipment, inventory, cameraX, cameraY) {
    let px=player.x-cameraX, py=player.y-cameraY;
    let handX=px+player.width+2, handY=py+14;
    let swing=Math.sin(Date.now()*0.008)*3;
    ctx.save(); ctx.translate(handX,handY+swing);
    if (typeof selectedItem==='number'&&selectedItem!==0&&inventory[selectedItem]>0) {
        ctx.scale(0.6,0.6); drawBlock(ctx,selectedItem,0,0);
    } else if (typeof selectedItem==='string') {
        ctx.font='22px sans-serif';
        const icons={hand:'✋',sword:'🗡️',pickaxe:'⛏️',axe:'🪓',shovel:'🪛',raw_pork:'🥩',cooked_pork:'🍖'};
        let icon=icons[selectedItem]||'✋';
        if(['sword','pickaxe','axe','shovel'].includes(selectedItem)&&equipment[selectedItem]===0) ctx.globalAlpha=0.35;
        ctx.fillText(icon,0,20);
    }
    ctx.restore();
}
