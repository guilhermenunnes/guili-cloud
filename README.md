# GUILI CLOUD

Plataforma em português para amigos jogarem, por streaming e direto do navegador, os jogos hospedados no Motorola Edge 40 do administrador, sem baixar os arquivos do jogo. O primeiro título do catálogo é o GTA V.

A versão atual traz a interface completa: início, catálogo, página do jogo com solicitação de conexão, salas privadas com código de acesso, tela da sala com o palco de vídeo e a área do administrador. O status do servidor é verificado de verdade. Enquanto o backend não existe, a tela mostra **offline**, e nenhuma ação finge ter funcionado.

## Tecnologias
- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router
- WebRTC (base do cliente em `src/lib/streaming/`)
- Netlify (hospedagem, Image CDN e, nas próximas etapas, Netlify Server, Database e Identity)

## Rodar localmente
```bash
npm install
netlify dev --port 8889   # ou: npm run dev
```

Variáveis opcionais (para as próximas etapas):
- `VITE_SIGNALING_URL`: URL WebSocket do servidor de sinalização
- `VITE_ICE_SERVERS`: JSON com servidores STUN/TURN

## Roadmap
Ver [PLAN.md](./PLAN.md). Próximos passos: servidor de sessões com banco de dados, login do administrador, sinalização WebRTC, app host para Android e controles de jogo.

## Privacidade
A GUILI CLOUD nunca pede acesso remoto ao celular do administrador. A transmissão é sempre iniciada pelo dono, no próprio aparelho, com a permissão de captura do Android.
