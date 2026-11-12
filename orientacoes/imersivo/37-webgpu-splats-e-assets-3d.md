# WebGPU, Gaussian Splatting, HTML-in-Canvas e assets 3D
Fonte: pesquisa do geo-orchestrator (Perplexity, 12/11/2026) e documentação oficial do Three.js, Khronos e WebKit.

## Essência

Em novembro de 2026 a cena 3D na web ganha quatro peças novas: o `WebGPURenderer` do Three.js r186 com materiais em TSL, o addon de Gaussian Splatting, o HTML-in-Canvas do Chrome 157 e o elemento `<model>` do Safari 27. A exuberância vem de escolher o backend certo, cortar o pós-processamento pelo orçamento de quadro e entregar assets enxutos (malha comprimida, textura KTX2, VRAM contada). Toda peça declara a reserva para o navegador que não a tem.

## Regras de construção

1. Orçamento de quadro: 16,7 ms a 60 Hz e 8,3 ms a 120 Hz. O pós-processamento ocupa no máximo metade do quadro (8,3 ms e 4,1 ms).
2. Backend: use `WebGPURenderer` com TSL quando houver WebGPU; ele cai sozinho para WebGL2. Compute shader, splats e mais de 100 mil partículas pedem WebGPU de verdade, e a reserva sem ele é poster ou vídeo.
3. Custos de pós-processamento em 1080p (referência de planejamento): tone mapping 0,2 ms, vinheta 0,2 ms, granulado 0,3 ms, bloom 1,5 ms, SSAO 2,5 ms, DOF 3,0 ms. SSAO e DOF só no tier vitrine.
4. Tone mapping: AgX como padrão; ACES quando a arte pede contraste mais duro.
5. Tetos de splats: celular 1 M, tablet 2 M, desktop 4 M, vitrine 8 M. Acima do teto, poda por opacidade até 2x e LOD em níveis acima disso. Cada splat ocupa cerca de 48 bytes.
6. Cor linear: `srgb-linear` como padrão e `display-p3-linear` em tela de gama ampla, nos dois casos como alvo do canvas WebGPU (Chrome 155 e 156). Reserva: sRGB com conversão manual no shader final.
7. HTML-in-Canvas: use só com detecção de recurso. Sem ele, DOM sobreposto ao canvas.
8. Compressão de malha: Draco para malha estática com 50 mil vértices ou mais, meshopt para animada ou pequena, nenhuma enquanto o arquivo ainda é editado.
9. Texturas KTX2: ETC1S (cerca de 2 bits por pixel) para cor, UASTC (8 bits por pixel) para normal map e UI.
10. VRAM: RGBA8 usa 4 bytes por pixel e a cadeia de mipmaps soma mais 1/3. Texturas transcodificadas ocupam 1 byte por pixel (BC7, ASTC 4x4) ou 0,5 (BC1).
11. Tetos de glTF: celular 100 mil triângulos, 8 texturas de até 2048 px, 100 draw calls e 5 MB; desktop 1 M, 24 texturas de até 4096 px, 300 draw calls e 25 MB; vitrine 3 M, 48 texturas, 500 draw calls e 50 MB.
12. `<model>`: fonte USDZ, Safari 27 em iOS, iPadOS e macOS. Reserva em `model-viewer` (GLB, USDZ para Quick Look) e, quando a cena tem lógica própria, React Three Fiber.

## Especificações

### Fatos datados

| Recurso | Estado | Data |
|---|---|---|
| HTML-in-Canvas | Chrome 157 estável; Firefox e Safari sem suporte estável equivalente | 3/11/2026 |
| `<model>` | Safari 27 estável em iOS, iPadOS e macOS; Chrome e Firefox sem o elemento | 14/9/2026 |
| Three.js r186 | Gaussian Splatting em addon TSL com `WebGPURenderer` | 24/9/2026 |
| WebGPU, cores lineares | `srgb-linear` e `display-p3-linear`, Chrome 155 e 156; depende do dispositivo | outubro de 2026 |

### Pós-processamento por tier (60 Hz)

| Efeito | Custo (ms) | Tier mínimo |
|---|---|---|
| Tone mapping | 0,2 | base |
| Vinheta | 0,2 | base |
| Granulado | 0,3 | base |
| Bloom | 1,5 | base |
| SSAO | 2,5 | vitrine |
| DOF | 3,0 | vitrine |

### Compressão

| Método | Melhor para | Observação |
|---|---|---|
| Draco | malha estática grande | maior redução (90 a 95%), decodifica em WASM |
| Meshopt | animação, morph targets, malha pequena | decodificação rápida, soma-se ao gzip |
| ETC1S | textura de cor | cerca de 2 bpp |
| UASTC | normal map, UI | 8 bpp |

## Receitas

1. Cena de vitrine: `chooseRenderBackend({ webgpu: true, splats: true })`, depois `postProcessingPlan({ tier: 'vitrine', efeitos: ['tone-mapping','bloom','ssao'] })`.
2. Splat no celular: `gaussianSplatPlan({ splats: 3000000, dispositivo: 'celular' })` entrega 1 M de splats com LOD.
3. Peça de produto no iPhone: `modelElementPlan` com USDZ, reserva em `model-viewer`.
4. Antes de publicar um GLB: `estimateVramBytes` e `gltfBudget` lado a lado.

## Prompts prontos

- "Monte a cena com WebGPURenderer do Three.js r186 e materiais TSL, com reserva declarada para WebGL2, bloom e tone mapping AgX dentro de 4 ms a 60 Hz."
- "Carregue a reconstrução por splats com o addon do r186, teto de 1 M no celular e LOD acima disso, e poster como reserva sem WebGPU."
- "Comprima o GLB com Draco se for estático ou meshopt se for animado, converta as texturas de cor para KTX2 ETC1S e as normais para UASTC, e liste a VRAM estimada."
- "Exiba o modelo com o elemento model em USDZ no Safari 27 e com model-viewer nos demais."

## Anti-padrões

- Escolher WebGPU sem reserva declarada.
- Empilhar SSAO, DOF e bloom no tier base.
- Comprimir com Draco uma malha animada ou pequena.
- Usar ETC1S em normal map.
- Contar VRAM pelo tamanho do arquivo KTX2 ou PNG em vez de pelos bytes por pixel na GPU.
- Detectar HTML-in-Canvas ou `<model>` pelo user agent.
- Subir splats do desktop para o celular sem teto.

## Referências

- HTML-in-Canvas: https://developer.chrome.com/blog/html-in-canvas
- `<model>` e Safari 27: https://webkit.org/blog/18325/webkit-features-for-safari-27-0/
- Three.js r186: https://github.com/mrdoob/three.js/releases/tag/r186
- Cores lineares no WebGPU: https://developer.chrome.com/blog/new-in-webgpu-155-156
- glTF e extensões de compressão, KTX2: https://www.khronos.org/gltf/
