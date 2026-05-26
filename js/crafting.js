// ══════════════════════════════════════════════════════
// CRAFTING
// ══════════════════════════════════════════════════════

const RECIPES = [
    { id:B.PLANK,      name:'Tábua (x4)',        cost:{[B.LOG]:1},               yield:4, req:null },
    { id:B.PLANK,      name:'Tábua Selva (x4)',  cost:{[B.JUNGLE_LOG]:1},        yield:4, req:null },
    { id:B.WORKBENCH,  name:'Bancada',            cost:{[B.PLANK]:4},             yield:1, req:null },
    { id:B.GLASS,      name:'Vidro',              cost:{[B.SAND]:2,[B.COAL]:1},   yield:2, req:B.FURNACE },
    { id:'stick',      name:'Graveto (x4)',       cost:{[B.PLANK]:2},             yield:4, req:null },
    { id:'pickaxe',    name:'Picareta Madeira',   cost:{[B.PLANK]:3,'stick':2},   yield:1, req:B.WORKBENCH, equip:1 },
    { id:'pickaxe',    name:'Picareta Pedra',     cost:{[B.STONE]:3,'stick':2},   yield:1, req:B.WORKBENCH, equip:2 },
    { id:'pickaxe',    name:'Picareta Ferro',     cost:{'iron_ingot':3,'stick':2},yield:1, req:B.WORKBENCH, equip:3 },
    { id:'pickaxe',    name:'Picareta Ouro',      cost:{'gold_ingot':3,'stick':2},yield:1, req:B.WORKBENCH, equip:4 },
    { id:'sword',      name:'Espada Madeira',     cost:{[B.PLANK]:2,'stick':1},   yield:1, req:B.WORKBENCH, equip:1 },
    { id:'sword',      name:'Espada Pedra',       cost:{[B.STONE]:2,'stick':1},   yield:1, req:B.WORKBENCH, equip:2 },
    { id:'sword',      name:'Espada Ferro',       cost:{'iron_ingot':2,'stick':1},yield:1, req:B.WORKBENCH, equip:3 },
    { id:'axe',        name:'Machado Madeira',    cost:{[B.PLANK]:3,'stick':2},   yield:1, req:B.WORKBENCH, equip:1 },
    { id:'axe',        name:'Machado Ferro',      cost:{'iron_ingot':3,'stick':2},yield:1, req:B.WORKBENCH, equip:3 },
    { id:'shovel',     name:'Pá Madeira',         cost:{[B.PLANK]:1,'stick':2},   yield:1, req:B.WORKBENCH, equip:1 },
    { id:B.FURNACE,    name:'Fornalha',            cost:{[B.STONE]:8},             yield:1, req:B.WORKBENCH },
    { id:B.TORCH,      name:'Tocha (x4)',          cost:{[B.COAL]:1,'stick':1},    yield:4, req:null },
    { id:'cooked_pork',name:'Assar Carne',         cost:{'raw_pork':1,[B.COAL]:1}, yield:1, req:B.FURNACE },
    { id:'iron_ingot', name:'Fundir Ferro',        cost:{[B.IRON]:1,[B.COAL]:1},   yield:1, req:B.FURNACE },
    { id:'gold_ingot', name:'Fundir Ouro',         cost:{[B.GOLD]:1,[B.COAL]:1},   yield:1, req:B.FURNACE },
];

function checkNearbyBlock(world, player, blockId) {
    let l=Math.floor(player.x/TILE)-3, r=Math.floor(player.x/TILE)+3;
    let t=Math.floor(player.y/TILE)-3, b=Math.floor(player.y/TILE)+3;
    for(let x=l;x<=r;x++) {
        for(let y=t;y<=b;y++) {
            if(world[x]&&world[x][y]===blockId) return true;
        }
    }
    return false;
}

function canCraftRecipe(r, inventory, world, player) {
    if(r.req===B.WORKBENCH&&!checkNearbyBlock(world,player,B.WORKBENCH)) return false;
    if(r.req===B.FURNACE&&!checkNearbyBlock(world,player,B.FURNACE)) return false;
    for(let mat in r.cost) { if((inventory[mat]||0)<r.cost[mat]) return false; }
    return true;
}

function craftRecipe(r, inventory, equipment) {
    for(let mat in r.cost) inventory[mat]-=r.cost[mat];
    if(r.equip) { equipment[r.id]=Math.max(equipment[r.id]||0,r.equip); }
    else { inventory[r.id]=(inventory[r.id]||0)+r.yield; }
}
