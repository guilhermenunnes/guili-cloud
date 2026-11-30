# GUILI CLOUD — Roadmap

Objetivo: amigos jogam títulos hospedados no Motorola Edge 40 do administrador por streaming, direto do navegador (Android ou desktop), sem baixar os arquivos do jogo e sem nunca dar acesso remoto ao celular.

Princípio: nada é exibido como funcionando antes de funcionar de verdade. Cada tela mostra o estado real do backend.

## Marco 1: Interface do produto ✅
- Telas: Início, Catálogo, Página do jogo (GTA V), Salas privadas (entrada por código), Sala (palco de vídeo), Área do administrador (sessões, solicitações, salas, host).
- Status do servidor real (`GET /api/status`, consulta a cada 30 s) que mostra offline até o backend existir.
- Diagnóstico real do aparelho do amigo (WebRTC, canal de dados, codecs, controles conectados).
- Base WebRTC no cliente em `src/lib/streaming/`: contrato de sinalização, transporte WebSocket e `ViewerConnection` (recebe vídeo e áudio, envia comandos pelo canal de dados).
- Navegação estilo app Android (barra inferior) e manifest para instalar na tela inicial.

## Marco 2: Servidor e dados
- Netlify Server (`netlify/server/index.ts`, Hono) com `GET /api/status`.
- Netlify Database (Drizzle): tabelas `games`, `rooms` (código único, nome, jogo, limite), `connection_requests` (apelido, jogo, sala, recado, status), `sessions`.
- Catálogo passa a vir do banco (`src/data/catalog.ts` vira seed).
- `POST /api/connection-requests` e `GET /api/rooms/:code` (os contratos já estão em `src/services/api.ts`).

## Marco 3: Login do administrador
- Netlify Identity com papel `admin`, rotas `/api/admin/*` protegidas.
- Painel ativo: aprovar ou recusar pedidos, criar salas (código gerado no servidor), gerar novo código, encerrar sessões, passar o controle.

## Marco 4: Sinalização WebRTC
- WebSocket no Netlify Server, que repassa as mensagens definidas em `src/lib/streaming/types.ts` (join, description, ice, host-status, kicked).
- Servidor TURN (ex.: serviço gerenciado) para redes 4G/5G com NAT restritivo, configurado em `VITE_ICE_SERVERS`.
- Sala conecta a `ViewerConnection` ao `<video>` do `StreamStage`, com estatísticas de fps, latência e perda de pacotes.

## Marco 5: App host Android
- O Chrome para Android não oferece captura de tela por `getDisplayMedia`, então o host precisa de um app nativo (Kotlin) com MediaProjection + libwebrtc. O Android pede permissão de captura no próprio aparelho a cada sessão.
- O app inicia a conexão de saída com o servidor e envia a oferta SDP com vídeo (H.264/VP8 por hardware) e áudio do jogo.
- Recebe comandos do canal de dados `input` e os injeta só dentro do jogo, sem acesso geral ao sistema.
- Teste de viabilidade do GTA V: não existe versão oficial para Android, então é preciso validar desempenho e estabilidade numa camada de compatibilidade antes de liberar.

## Marco 6: Controles e experiência de jogo
- Envio de controle (Gamepad API), teclado e layout de toque na tela.
- Fila "um joga, outros assistem", troca de vez, chat da sala.
- Seleção de qualidade (720p/1080p, bitrate adaptativo) e reconexão automática.
