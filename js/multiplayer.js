// ══════════════════════════════════════════════════════
// SISTEMA MULTIPLAYER (P2P simulado via BroadcastChannel)
// Usa localStorage para sinalização + BroadcastChannel para msgs em tempo real
// Funciona entre abas do mesmo navegador — para jogar em rede real,
// substitua pelo seu servidor WebSocket.
// ══════════════════════════════════════════════════════

const MP = {
    channel: null,
    roomCode: null,
    isHost: false,
    myNick: '',
    players: {},      // { nick: { x, y, facingRight, hp } }
    mode: 'solo',     // 'solo' | 'host' | 'guest'

    init(code, nick, host) {
        this.roomCode = code;
        this.myNick = nick;
        this.isHost = host;
        this.mode = host ? 'host' : 'guest';
        this.players[nick] = { x: 0, y: 0, facingRight: true, hp: 100, color: randomColor(nick) };
        this.channel = new BroadcastChannel('mc2d_room_' + code);
        this.channel.onmessage = (e) => this._onMessage(e.data);
        this._broadcast({ type: 'join', nick, color: this.players[nick].color });
        document.getElementById('mp-badge').style.display = 'block';
        document.getElementById('mp-players-hud').style.display = 'block';
        this._updateHUD();
    },

    _broadcast(data) {
        if (this.channel) this.channel.postMessage(data);
    },

    _onMessage(data) {
        if (data.type === 'join') {
            if (!this.players[data.nick]) {
                this.players[data.nick] = { x: 0, y: 0, facingRight: true, hp: 100, color: data.color || randomColor(data.nick) };
                this._updateHUD();
                this._broadcast({ type: 'join', nick: this.myNick, color: this.players[this.myNick].color });
            }
        } else if (data.type === 'pos') {
            if (data.nick !== this.myNick) {
                if (!this.players[data.nick]) this.players[data.nick] = { color: data.color || randomColor(data.nick) };
                Object.assign(this.players[data.nick], { x: data.x, y: data.y, facingRight: data.fr, hp: data.hp });
                this._updateHUD();
            }
        } else if (data.type === 'leave') {
            delete this.players[data.nick];
            this._updateHUD();
        } else if (data.type === 'block') {
            if (window._mpBlockCallback) window._mpBlockCallback(data.gx, data.gy, data.id);
        }
    },

    sendPos(player) {
        this._broadcast({
            type: 'pos', nick: this.myNick,
            x: player.x, y: player.y, fr: player.facingRight, hp: player.hp,
            color: this.players[this.myNick]?.color
        });
    },

    sendBlock(gx, gy, id) {
        this._broadcast({ type: 'block', nick: this.myNick, gx, gy, id });
    },

    _updateHUD() {
        const list = document.getElementById('mp-players-list');
        list.innerHTML = Object.entries(this.players).map(([nick, p]) =>
            `<div style="color:${p.color || '#fff'};margin-bottom:3px">● ${nick} ${p.hp !== undefined ? '❤'+Math.ceil(p.hp) : ''}</div>`
        ).join('');
    },

    leave() {
        if (this.channel) {
            this._broadcast({ type: 'leave', nick: this.myNick });
            this.channel.close();
        }
    }
};

function randomColor(nick) {
    const colors = ['#ff8a65','#ffb74d','#fff176','#aed581','#4fc3f7','#ce93d8','#f48fb1','#80cbc4','#e6ee9c'];
    let h = 0; for (let c of nick) h = (h * 31 + c.charCodeAt(0)) & 0xffffffff;
    return colors[Math.abs(h) % colors.length];
}

// ── Rooms via localStorage (sinalização)
const ROOMS_KEY = 'mc2d_rooms';
function getRooms() { try { return JSON.parse(localStorage.getItem(ROOMS_KEY) || '{}'); } catch { return {}; } }
function saveRooms(r) { localStorage.setItem(ROOMS_KEY, JSON.stringify(r)); }

function generateCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

// ── UI do Lobby
let pendingCode = null;
let pendingNick = null;
let lobbyInterval = null;

function showCard(id) {
    ['card-main','card-create','card-waiting','card-join'].forEach(c => {
        document.getElementById(c).style.display = c === id ? 'block' : 'none';
    });
}
function showMain() { clearInterval(lobbyInterval); showCard('card-main'); }
function showCreate() { showCard('card-create'); document.getElementById('nick-create').focus(); }
function showJoin() { showCard('card-join'); document.getElementById('nick-join').focus(); }

function startSolo() {
    const nick = document.getElementById('nick-input').value.trim() || 'Jogador';
    document.getElementById('err-main').textContent = '';
    MP.myNick = nick;
    MP.mode = 'solo';
    hideLobby();
    initGame();
}

function createRoom() {
    const nick = document.getElementById('nick-create').value.trim();
    if (!nick) { return; }
    const code = generateCode();
    const rooms = getRooms();
    rooms[code] = { host: nick, players: [nick], created: Date.now() };
    saveRooms(rooms);
    pendingCode = code;
    pendingNick = nick;
    document.getElementById('room-code-display').textContent = code;
    showCard('card-waiting');
    updateWaitingPlayers([nick]);
    lobbyInterval = setInterval(() => {
        const r = getRooms()[code];
        if (r) updateWaitingPlayers(r.players);
    }, 1000);
}

function updateWaitingPlayers(list) {
    document.getElementById('waiting-players').innerHTML = list.map(n =>
        `<div class="player-entry"><div class="dot"></div>${n}</div>`
    ).join('');
}

function startMultiplayer() {
    clearInterval(lobbyInterval);
    if (!pendingCode || !pendingNick) return;
    MP.init(pendingCode, pendingNick, true);
    hideLobby();
    initGame();
}

function cancelRoom() {
    clearInterval(lobbyInterval);
    if (pendingCode) {
        const rooms = getRooms(); delete rooms[pendingCode]; saveRooms(rooms);
    }
    pendingCode = null;
    showMain();
}

function joinRoom() {
    const nick = document.getElementById('nick-join').value.trim();
    const code = document.getElementById('code-input').value.trim();
    const err = document.getElementById('err-join');
    if (!nick) { err.textContent = 'Digite seu nick!'; return; }
    if (!/^\d{6}$/.test(code)) { err.textContent = 'Código inválido (6 dígitos)'; return; }
    const rooms = getRooms();
    if (!rooms[code]) { err.textContent = 'Sala não encontrada. Verifique o código.'; return; }
    err.textContent = '';
    rooms[code].players.push(nick);
    saveRooms(rooms);
    MP.init(code, nick, false);
    hideLobby();
    initGame();
}

function hideLobby() {
    document.getElementById('lobby').style.display = 'none';
}

// ── Tecla Enter nos inputs
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('nick-input').addEventListener('keydown', e => { if(e.key==='Enter') startSolo(); });
    document.getElementById('nick-create').addEventListener('keydown', e => { if(e.key==='Enter') createRoom(); });
    document.getElementById('code-input').addEventListener('keydown', e => { if(e.key==='Enter') joinRoom(); });
    document.getElementById('code-input').addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g,'');
    });
});
