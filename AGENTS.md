# AGENTS.md — GUILI CLOUD

Continue a partir de **PLAN.md**. O Marco 1 (interface) está pronto, e o próximo é o Marco 2 (Netlify Server + Netlify Database).

## Arquitetura
- SPA estática com Vite + React 19 + TypeScript, Tailwind v4 e React Router. `netlify.toml` publica `dist/` com redirect SPA `/* → /index.html`.
- **Sem framework full-stack de propósito**: o backend futuro (API + WebSocket de sinalização) roda num Netlify Server em `netlify/server/index.ts`. Um catch-all de framework engoliria essas rotas.
- Toda a interface está em português (pt-BR).

## Diretórios
- `src/pages/`: telas (Home, Catalog, GameDetail, Rooms, Room, Admin, NotFound).
- `src/components/`: layout (header + barra inferior estilo Android), StatusBadge/ServerStatusPanel, GameCover (capa tipográfica original, sem marcas do estúdio), RequestConnectionDialog, StreamStage (`<video>` da transmissão), DeviceDiagnostics.
- `src/data/catalog.ts`: catálogo estático, que vira seed do banco no Marco 2.
- `src/services/api.ts`: cliente da API com os contratos dos endpoints futuros (`/api/status`, `/api/connection-requests`, `/api/rooms/:code`). Qualquer resposta que não seja JSON vira `ServiceUnavailableError`.
- `src/services/useServerStatus.tsx`: provider que consulta o status a cada 30 s.
- `src/services/roomCode.ts`: formato do código de sala (6 caracteres, sem 0/O/1/I/L).
- `src/lib/streaming/`: base WebRTC (tipos de sinalização, `WebSocketSignaling`, `ViewerConnection`, detecção de recursos).

## Convenções e decisões
- **Nunca simular funcionalidade.** Sem backend, o status mostra offline, os envios ficam desativados e os erros são honestos. Não adicione dados falsos de sessões ou salas.
- **Nunca pedir acesso remoto ao celular do host.** O app host (Marco 5) inicia a conexão de saída e captura a tela com a permissão do Android.
- O Chrome para Android não tem `getDisplayMedia`, por isso o host será um app nativo e não uma página web.
- Imagens passam pelo Netlify Image CDN (`/.netlify/images?url=/img/...`). `scripts/generate-hero.mjs` gerou a imagem do topo via AI Gateway.
- Tema: variáveis em `src/index.css` (`ink`, `panel`, `line`, `signal` lime, `amber`, `danger`). Fontes: Bricolage Grotesque (títulos), Figtree (texto), IBM Plex Mono (telemetria).
