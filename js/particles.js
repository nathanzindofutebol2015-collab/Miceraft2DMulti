// ══════════════════════════════════════════════════════
// PARTÍCULAS
// ══════════════════════════════════════════════════════

const particles = [];

function spawnBreakParticles(blockId, wx, wy) {
    const colors = PARTICLE_COLORS[blockId] || ['#aaaaaa', '#888888', '#cccccc'];
    const count = 8 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
        particles.push({
            x: wx * TILE + Math.random() * TILE, y: wy * TILE + Math.random() * TILE,
            vx: (Math.random() - 0.5) * 6, vy: -(Math.random() * 5 + 1),
            size: 3 + Math.random() * 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1.0, decay: 0.03 + Math.random() * 0.03, gravity: 0.25,
            rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.3,
        });
    }
}

function spawnWaterSplash(wx, wy) {
    for (let i = 0; i < 6; i++) {
        particles.push({
            x: wx, y: wy,
            vx: (Math.random()-0.5)*4, vy: -(Math.random()*3+1),
            size: 2+Math.random()*3, color: '#4ab4ff',
            life: 1.0, decay: 0.05, gravity: 0.2, rotation:0, rotSpeed:0
        });
    }
}

function spawnHitParticles(ex, ey, color) {
    for (let i = 0; i < 4; i++) {
        particles.push({
            x: ex+Math.random()*20, y: ey+Math.random()*20,
            vx: (Math.random()-0.5)*5, vy: -(Math.random()*3),
            size: 3+Math.random()*3, color,
            life:1.0, decay:0.08, gravity:0.15, rotation:0, rotSpeed:0
        });
    }
}

function updateParticles() {
    for (let i = particles.length-1; i >= 0; i--) {
        let p = particles[i];
        p.vy += p.gravity; p.x += p.vx; p.y += p.vy;
        p.vx *= 0.95; p.rotation += p.rotSpeed; p.life -= p.decay;
        if (p.life <= 0) particles.splice(i, 1);
    }
}

function drawParticles(ctx, cameraX, cameraY) {
    for (let p of particles) {
        ctx.save(); ctx.globalAlpha = p.life;
        ctx.translate(p.x - cameraX, p.y - cameraY); ctx.rotate(p.rotation);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
}
