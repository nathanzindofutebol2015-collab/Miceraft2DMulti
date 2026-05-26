// ══════════════════════════════════════════════════════
// WORLDGEN
// ══════════════════════════════════════════════════════

function noise(x, scale, seed=0) {
    return (Math.sin(x*scale+seed)*0.5 + Math.sin(x*scale*2.1+seed*1.3)*0.25 + Math.sin(x*scale*4.3+seed*2.7)*0.125);
}

function getBiome(x) {
    let n = noise(x, 0.007, 42);
    if (n < -0.3) return 'DESERT';
    if (n < -0.1) return 'SAVANNA';
    if (n < 0.1)  return 'PLAINS';
    if (n < 0.25) return 'FOREST';
    if (n < 0.4)  return 'JUNGLE';
    return 'TUNDRA';
}

function getSurfaceBlock(biome) {
    switch(biome) {
        case 'DESERT': return B.SAND;
        case 'TUNDRA': return B.SNOW_GRASS;
        default: return B.GRASS;
    }
}

function getSubBlock(biome) {
    switch(biome) {
        case 'DESERT': return B.SAND;
        case 'TUNDRA': return B.TUNDRA_DIRT;
        default: return B.DIRT;
    }
}

function buildRiverMap() {
    const rivers = new Set();
    for (let x = 0; x < COLS; x++) {
        if (Math.abs(noise(x, 0.012, 99)) < 0.018) rivers.add(x);
    }
    const expanded = new Set();
    for (let rx of rivers) {
        for (let dx=-4; dx<=4; dx++) {
            let xx = rx+dx;
            if (xx>=0 && xx<COLS) expanded.add(xx);
        }
    }
    return expanded;
}

function generateWorld(world, entities) {
    for (let x=0; x<COLS; x++) world[x] = new Array(ROWS).fill(0);
    const riverCols = buildRiverMap();
    const heights = new Array(COLS), biomeMap = new Array(COLS);
    const SEA_LEVEL = Math.floor(ROWS*0.5);

    for (let x=0; x<COLS; x++) {
        biomeMap[x] = getBiome(x);
        let h = SEA_LEVEL + Math.floor(noise(x,0.08,7)*6);
        if (biomeMap[x]==='DESERT') h = SEA_LEVEL+Math.floor(noise(x,0.04,7)*3);
        if (biomeMap[x]==='TUNDRA') h = SEA_LEVEL+Math.floor(noise(x,0.05,7)*4)-3;
        if (biomeMap[x]==='JUNGLE') h = SEA_LEVEL+Math.floor(noise(x,0.1,7)*8);
        heights[x] = h;
    }

    for (let x=1; x<COLS-1; x++) {
        if (riverCols.has(x)) heights[x] = SEA_LEVEL+1;
    }

    for (let x=0; x<COLS; x++) {
        let h=heights[x], biome=biomeMap[x], isRiver=riverCols.has(x);
        for (let y=0; y<ROWS; y++) {
            if (y<h) { world[x][y]=B.AIR; }
            else if (isRiver&&y>=h&&y<h+4) { world[x][y]=B.WATER; }
            else if (y===h) { world[x][y]=getSurfaceBlock(biome); }
            else if (y<h+4) { world[x][y]=getSubBlock(biome); }
            else {
                let rand=Math.random(), depth=y-h;
                if (y>h+20&&rand<0.015) world[x][y]=B.DIAMOND;
                else if (y>h+10&&rand<0.05) world[x][y]=B.GOLD;
                else if (y>h+5&&rand<0.06)  world[x][y]=B.IRON;
                else if (rand<0.08) world[x][y]=B.COAL;
                else if (depth>2&&rand<0.04) world[x][y]=B.GRAVEL;
                else world[x][y]=B.STONE;
            }
        }
        if (!isRiver) {
            let nearRiver = riverCols.has(x-1)||riverCols.has(x+1)||riverCols.has(x-2)||riverCols.has(x+2);
            if (nearRiver) {
                for(let dy=0; dy<3; dy++) {
                    if(world[x][heights[x]+dy]!==B.AIR) world[x][heights[x]+dy]=B.CLAY;
                }
            }
        }
    }

    for (let x=2; x<COLS-6; x++) {
        let h=heights[x], biome=biomeMap[x];
        if (riverCols.has(x)) continue;
        if (world[x][h]===B.AIR||world[x][h]===B.WATER) continue;

        // Árvores Floresta/Planícies
        if ((biome==='FOREST'||biome==='PLAINS')&&Math.random()<(biome==='FOREST'?0.12:0.06)&&x>5&&x<COLS-5) {
            let th=Math.floor(Math.random()*3)+4;
            for(let ty=1;ty<=th;ty++) { if(h-ty>=0) world[x][h-ty]=B.LOG; }
            for(let lx=-2;lx<=2;lx++) { for(let ly=-2;ly<=1;ly++) {
                let wx=x+lx,wy=h-th+ly;
                if(wx>=0&&wx<COLS&&wy>=0&&wy<ROWS&&world[wx][wy]===B.AIR) world[wx][wy]=B.LEAVES;
            }}
        }

        // Árvores Selva
        if (biome==='JUNGLE'&&Math.random()<0.15&&x>5&&x<COLS-5) {
            let th=Math.floor(Math.random()*5)+7;
            for(let ty=1;ty<=th;ty++) { if(h-ty>=0) world[x][h-ty]=B.JUNGLE_LOG; }
            for(let lx=-3;lx<=3;lx++) { for(let ly=-3;ly<=1;ly++) {
                let wx=x+lx,wy=h-th+ly;
                if(wx>=0&&wx<COLS&&wy>=0&&wy<ROWS&&world[wx][wy]===B.AIR) world[wx][wy]=B.JUNGLE_LEAVES;
            }}
        }

        // Cactos e arbustos mortos
        if (biome==='DESERT'&&Math.random()<0.04) {
            let ch=Math.floor(Math.random()*2)+2;
            for(let cy=1;cy<=ch;cy++) { if(h-cy>=0) world[x][h-cy]=B.CACTUS; }
        }
        if (biome==='DESERT'&&Math.random()<0.06) {
            if(h-1>=0) world[x][h-1]=B.DEAD_SHRUB;
        }

        // Neve e gelo
        if (biome==='TUNDRA') {
            if(Math.random()<0.3&&h-1>=0&&world[x][h-1]===B.AIR) world[x][h-1]=B.SNOW;
            for(let y=h;y<ROWS&&y<h+8;y++) { if(world[x][y]===B.WATER) world[x][y]=B.ICE; }
        }

        // Cabanas
        if ((biome==='PLAINS'||biome==='SAVANNA')&&Math.random()<0.015&&x%30<3&&x>20&&x<COLS-10) {
            world[x][h]=B.PLANK; world[x+1][h]=B.PLANK; world[x+2][h]=B.PLANK; world[x+3][h]=B.PLANK;
            world[x][h-1]=B.LOG; world[x][h-2]=B.LOG; world[x][h-3]=B.LOG;
            world[x+3][h-1]=B.LOG; world[x+3][h-2]=B.LOG; world[x+3][h-3]=B.LOG;
            world[x][h-4]=B.PLANK; world[x+1][h-4]=B.PLANK; world[x+2][h-4]=B.PLANK; world[x+3][h-4]=B.PLANK;
            entities.push({ type:'villager', x:(x+1)*TILE, y:(h-2)*TILE, width:30, height:60, vx:1, vy:0, hp:40, maxHp:40, color:'#c68c53' });
        }

        // Mobs
        if (Math.random()<0.04) entities.push({ type:'pig', x:x*TILE, y:(h-1)*TILE, width:35, height:25, vx:0.5, vy:0, hp:20, maxHp:20, color:'#ffb3c6' });
        if (Math.random()<0.025) entities.push({ type:'zombie', x:x*TILE, y:(h-2)*TILE, width:30, height:60, vx:-1, vy:0, hp:50, maxHp:50, color:'#4a7c4e' });
        if (biome==='DESERT'&&Math.random()<0.02) entities.push({ type:'skeleton', x:x*TILE, y:(h-2)*TILE, width:28, height:58, vx:0.8, vy:0, hp:30, maxHp:30, color:'#e8e0c8' });
        if (biome==='JUNGLE'&&Math.random()<0.02) entities.push({ type:'spider', x:x*TILE, y:(h-1)*TILE, width:40, height:20, vx:1.5, vy:0, hp:35, maxHp:35, color:'#3a2040' });
    }
}
