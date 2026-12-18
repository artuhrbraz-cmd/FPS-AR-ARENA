# FPS AR Arena — v0.2.0

Experiência web FPS em realidade aumentada, independente do Laser Wars.

## Novidades 0.2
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
