# FPS AR Arena — v0.3.0

Experiência web FPS em realidade aumentada, independente do Laser Wars.

## Novidades 0.3\n- Layout responsivo para retrato e paisagem, com áreas seguras e viewport dinâmica.\n- Solicitação de tela cheia ao iniciar a navegação/partida para ocultar a barra do navegador em navegadores compatíveis.\n- Manifesto e service worker para instalação como PWA; em modo instalado, abre sem a interface do navegador.\n\n## Novidades 0.2
- Interface horizontal com direção visual tática/cinematográfica original.
- Menu inicial, navegação de modos, arsenal e perfil.
- Tela de carregamento antes do campo de treinamento.
- Modo de treinamento com câmera traseira e detecção experimental de pose via MediaPipe.
- HUD de mira, pontuação, acertos e precisão.
- Solicitação de orientação landscape ao iniciar treinamento; em retrato, apresenta aviso para girar o aparelho.
- Processamento de câmera e pose no próprio navegador, sem enviar vídeo ao servidor.

## Como testar
Abra a URL HTTPS no Chrome Android, gire o celular para horizontal, selecione Modos > Campo de Treinamento e permita a câmera.

## Limitações
Ainda não é um FPS multiplayer final. Multiplayer/salas, sincronização, seleção real de armas, animações 3D e colisão robusta estão planejados. A pontuação é um protótipo baseado na proximidade da mira com landmarks corporais. O reconhecimento precisa de internet para carregar o modelo MediaPipe.

## Tela cheia e instalação
No Chrome Android, toque em Iniciar Operação para solicitar tela cheia. O navegador pode negar a solicitação conforme suas políticas. Para a experiência mais limpa, use o menu do Chrome > Adicionar à tela inicial/Instalar app e abra pelo ícone instalado.
