# ⛏ Minecraft 2D — Multiplayer

Um clone 2D do Minecraft feito em HTML5 Canvas puro, com modo Solo e Multiplayer entre abas do navegador.

## 🎮 Como jogar

| Tecla | Ação |
|-------|------|
| `WASD` / Setas | Mover / Pular |
| `E` | Abrir Inventário & Crafting |
| `1–0` | Selecionar slot da hotbar |
| Scroll do mouse | Navegar pela hotbar |
| Botão esquerdo | Quebrar bloco / Atacar mob |
| Botão direito | Colocar bloco / Comer |

## 🌍 Biomas

- 🌲 Floresta
- 🌵 Deserto
- ❄️ Tundra
- 🌴 Selva
- 🌾 Savana
- 🌿 Planícies

## 🌐 Multiplayer

O multiplayer funciona **entre abas do mesmo navegador** via `BroadcastChannel` + `localStorage`.

Para jogar em rede real, substitua o sistema de `BroadcastChannel` em `js/multiplayer.js` por um servidor WebSocket.

## 📁 Estrutura do Projeto

```
minecraft2d/
├── index.html          # Página principal
├── css/
│   └── style.css       # Estilos (lobby, HUD, UI)
└── js/
    ├── constants.js    # Blocos, biomas, cores, stats
    ├── particles.js    # Sistema de partículas
    ├── worldgen.js     # Geração procedural do mundo
    ├── renderer.js     # Renderização de blocos e player
    ├── crafting.js     # Receitas e sistema de crafting
    ├── multiplayer.js  # Lobby e sistema P2P
    └── game.js         # Loop principal do jogo
```

## 🚀 Deploy no GitHub Pages

1. Suba todos os arquivos para um repositório no GitHub
2. Vá em **Settings → Pages**
3. Em **Source**, selecione `main` branch e pasta `/ (root)`
4. Acesse `https://<seu-usuario>.github.io/<nome-do-repo>`

## 🛠️ Tecnologias

- HTML5 Canvas API
- JavaScript puro (sem frameworks)
- BroadcastChannel API (multiplayer local)
- localStorage (sinalização de salas)
