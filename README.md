# FPS AR Arena — Protótipo 0.1

Jogo experimental de tiro em realidade aumentada para navegador, independente do Laser Wars.

## Como testar
1. Publique o repositório em um host HTTPS (por exemplo, Vercel).
2. Abra o endereço no Chrome do celular.
3. Toque em **Ativar câmera** e permita o acesso à câmera traseira.
4. Aponte para uma pessoa em ambiente bem iluminado.
5. Alinhe a mira com um ponto corporal detectado e toque em **Disparar**.

## O que esta versão entrega
- Interface web responsiva e HUD de pontuação.
- Acesso à câmera traseira via getUserMedia.
- Detecção experimental de até duas poses usando MediaPipe Pose Landmarker.
- Esqueleto e pontos corporais desenhados localmente.
- Teste local de disparo com pontuação por região corporal aproximada.
- Vídeo não é transmitido para servidor.

## Limitações conhecidas
- É uma prova técnica inicial, não um FPS multiplayer completo.
- O disparo é validado pela proximidade da mira com landmarks visíveis; não é reconhecimento robusto de projéteis ou colisão 3D.
- Não há salas, sincronização entre jogadores, cadastro, armas, munição real ou matchmaking.
- A biblioteca e o modelo são carregados de CDNs; é necessária conexão com internet na primeira abertura.
- Para jogar em multiplayer será necessário configurar um backend de salas e sincronização (planejado: Supabase Realtime).

## Segurança e privacidade
O processamento da câmera e da pose acontece no navegador do aparelho. O código não envia frames de vídeo para um servidor. Use apenas em brincadeiras seguras, sem armas reais, e respeite o espaço das pessoas.

## Tecnologias
HTML, CSS, JavaScript, MediaPipe Tasks Vision.
