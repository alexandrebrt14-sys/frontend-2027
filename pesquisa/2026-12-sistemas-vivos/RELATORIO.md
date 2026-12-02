# Sistemas vivos em escala: medição das camadas de desenho (02/12/2026)

Pergunta: quantos elementos se movendo a cada quadro cada tecnologia de desenho aguenta no navegador, para escolher a camada de cada grupo numa demonstração de sistema em operação.

Ambiente: Intel Core i9-13900HX (32 threads), NVIDIA RTX 4060 Laptop por ANGLE D3D11, Chromium 156.0.8078.4 em headless com placa de vídeo, Playwright 1.64.1, Windows 11 Pro, DPR 1, palco de 1440 x 900 px. Cada combinação rodou uma vez: 30 quadros de aquecimento e 120 medidos.

Resultado a 60 quadros por segundo (média até 16,7 ms e p95 até 25 ms), maior quantidade da grade 100, 300, 1.000, 3.000, 10.000, 30.000, 100.000, 300.000 e 1.000.000:

- SVG 300 e HTML com transform 300 (com CPU 4x: 100 e 300).
- Canvas 2D 3.000 (com CPU 4x: 1.000); com um rótulo de texto por elemento, 1.000.
- PixiJS 8.23 com ParticleContainer 100.000 com a placa sincronizada (com CPU 4x: 30.000); acima disso o JavaScript que reposiciona cada partícula domina.
- WebGL2 com a posição calculada no shader 1.000.000, a 5,6 ms com a placa sincronizada.

Medida no celular: a página `bench-celular.html`, nesta pasta, roda no próprio aparelho com a mesma cena de pontos, palco do tamanho da tela, densidade de pixels 1,5 (a que a cena viva usa no celular) e orçamento pela taxa de atualização da tela, porque o navegador do celular não deixa desligar o limite de 60 ou 120 Hz. Ela devolve um JSON que `phoneCapacities` converte na coluna `celular60` de `CAMADAS_DE_DESENHO`. Até chegar o primeiro resultado de um aparelho real, a coluna continua com a aproximação de CPU em 4x, e o WebGL2 sem número.

Limites da medida: uma máquina só, uma rodada por combinação, nenhuma medida de composição na tela, e o estrangulamento de CPU não imita a placa de vídeo de um celular. Os dados completos estão em `medicao-camadas-de-desenho.json`; o código, em `receitas/imersivo/lab-sistema-vivo.md`.
