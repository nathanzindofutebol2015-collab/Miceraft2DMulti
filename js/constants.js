// ══════════════════════════════════════════════════════
// CONSTANTES
// ══════════════════════════════════════════════════════

const TILE = 40;
const COLS = 400;
const ROWS = 80;

const B = {
    AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, COAL: 4, IRON: 5, DIAMOND: 6,
    LOG: 7, LEAVES: 8, PLANK: 9, WORKBENCH: 10, FURNACE: 11,
    SAND: 12, CACTUS: 13, WATER: 14, SNOW: 15, ICE: 16,
    GRAVEL: 17, CLAY: 18, JUNGLE_LOG: 19, JUNGLE_LEAVES: 20,
    TORCH: 21, GLASS: 22, GOLD: 23, LAVA: 24,
    SNOW_GRASS: 25, DEAD_SHRUB: 26, TUNDRA_DIRT: 27
};

const BLOCK_COLORS = {
    [B.GRASS]: '#4d9432', [B.DIRT]: '#6e4c30', [B.STONE]: '#7d7d7d',
    [B.COAL]: '#333333', [B.IRON]: '#dcb897', [B.DIAMOND]: '#00f2ff',
    [B.LOG]: '#5c4033', [B.LEAVES]: '#2d6a1d', [B.PLANK]: '#b2875b',
    [B.WORKBENCH]: '#8b5a2b', [B.FURNACE]: '#555555',
    [B.SAND]: '#e8d59a', [B.CACTUS]: '#3a7d44', [B.WATER]: '#1e90ff',
    [B.SNOW]: '#e8f0f0', [B.ICE]: '#aad4e8',
    [B.GRAVEL]: '#888888', [B.CLAY]: '#c4a882',
    [B.JUNGLE_LOG]: '#4a3828', [B.JUNGLE_LEAVES]: '#1a8c2a',
    [B.TORCH]: '#ff9900', [B.GLASS]: '#c8e8f8',
    [B.GOLD]: '#ffd700', [B.LAVA]: '#ff4500',
    [B.SNOW_GRASS]: '#c8e0c8', [B.DEAD_SHRUB]: '#9e7a4e',
    [B.TUNDRA_DIRT]: '#7a6a5a'
};

const BLOCK_STATS = {
    [B.GRASS]:   { hp: 30,  tool: 'shovel', drop: B.DIRT },
    [B.DIRT]:    { hp: 30,  tool: 'shovel' },
    [B.STONE]:   { hp: 100, tool: 'pickaxe', drop: B.STONE },
    [B.COAL]:    { hp: 150, tool: 'pickaxe' },
    [B.IRON]:    { hp: 200, tool: 'pickaxe' },
    [B.DIAMOND]: { hp: 400, tool: 'pickaxe' },
    [B.LOG]:     { hp: 80,  tool: 'axe' },
    [B.LEAVES]:  { hp: 10,  tool: 'hand' },
    [B.PLANK]:   { hp: 80,  tool: 'axe' },
    [B.WORKBENCH]:{ hp: 100, tool: 'axe' },
    [B.FURNACE]: { hp: 150, tool: 'pickaxe' },
    [B.SAND]:    { hp: 25,  tool: 'shovel' },
    [B.CACTUS]:  { hp: 20,  tool: 'hand' },
    [B.WATER]:   { hp: 999, tool: 'none' },
    [B.SNOW]:    { hp: 15,  tool: 'shovel' },
    [B.ICE]:     { hp: 80,  tool: 'pickaxe' },
    [B.GRAVEL]:  { hp: 30,  tool: 'shovel', drop: B.STONE },
    [B.CLAY]:    { hp: 40,  tool: 'shovel' },
    [B.JUNGLE_LOG]:{ hp: 80, tool: 'axe' },
    [B.JUNGLE_LEAVES]:{ hp:10, tool:'hand'},
    [B.TORCH]:   { hp: 5,   tool: 'hand' },
    [B.GLASS]:   { hp: 20,  tool: 'hand' },
    [B.GOLD]:    { hp: 200, tool: 'pickaxe' },
    [B.LAVA]:    { hp: 999, tool: 'none' },
    [B.SNOW_GRASS]:{ hp:30, tool:'shovel' },
    [B.DEAD_SHRUB]:{ hp:5,  tool:'hand' },
    [B.TUNDRA_DIRT]:{ hp:30, tool:'shovel' }
};

const PARTICLE_COLORS = {
    [B.GRASS]: ['#4d9432','#5ab33c','#3d7425'],
    [B.DIRT]:  ['#6e4c30','#7d5535','#5a3c26'],
    [B.STONE]: ['#7d7d7d','#8d8d8d','#6d6d6d'],
    [B.COAL]:  ['#333','#222','#444'],
    [B.IRON]:  ['#dcb897','#c9a07a','#edd0af'],
    [B.DIAMOND]:['#00f2ff','#00d0e8','#80f8ff'],
    [B.LOG]:   ['#5c4033','#6b4f40','#4a3326'],
    [B.SAND]:  ['#e8d59a','#d4c080','#f0e0a0'],
    [B.SNOW]:  ['#e8f0f0','#ffffff','#d0e8e8'],
    [B.WATER]: ['#1e90ff','#0070dd','#40a8ff'],
    [B.GRAVEL]:['#888','#999','#777'],
};

const BIOMES = {
    FOREST:  { name: '🌲 Floresta',   sky: '#87CEEB', fog: null },
    DESERT:  { name: '🌵 Deserto',    sky: '#f0c060', fog: 'rgba(240,180,60,0.08)' },
    TUNDRA:  { name: '❄️ Tundra',    sky: '#b0c8e0', fog: 'rgba(180,210,240,0.1)' },
    JUNGLE:  { name: '🌴 Selva',      sky: '#5a9e3a', fog: 'rgba(50,120,20,0.07)' },
    SAVANNA: { name: '🌾 Savana',     sky: '#d4a84b', fog: null },
    PLAINS:  { name: '🌿 Planícies',  sky: '#7ec8e3', fog: null },
};
