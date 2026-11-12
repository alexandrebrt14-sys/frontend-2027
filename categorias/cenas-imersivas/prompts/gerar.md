# Gerar: Cenas imersivas 3D e WebGL

Pedido:

{{brief}}

Plano:

{{plano}}

Produza o artefato completo no formato Componente React com @react-three/fiber, drei e, quando pedido, rapier e xr; ou cena Three.js pura em módulo ES, dentro de um único bloco de código. Siga o método:

Toda cena nasce de uma ficha de dez campos (validate3dSceneSpec em src/algoritmos/imersivo/cena-3d.mjs): objetivo, metáfora, roteiro de 10 a 20 s, dado real, biblioteca, estados, orçamento, assinatura, critério de aceite e prompt contêiner.

Duas camadas de qualidade (canvasTier): base com dpr até 1,5 e frameloop sob demanda; vitrine com dpr até 2, sombras e bloom quando o medidor passa de 55 fps no desktop. O orçamento do quadro é 16,7 ms a 60 Hz e 8,3 ms a 120 Hz.

O peso pesado chega depois de um gesto: física (1,4 MB de WebAssembly) e VR só depois do botão, com isSessionSupported conferido. Uma assinatura por página, no herói.

O caminho de imersão sai de immersionRoute: model-viewer para objeto com AR, WebXR com R3F para cena própria com física, elemento model com USDZ para ambiente no visionOS.

Ferramentas preferidas: three 0.184, @react-three/fiber 9.6, @react-three/drei 10.7, @react-three/rapier 2.2 (física sob demanda), @react-three/xr 6.6, GSAP 3.15, Web Workers e OffscreenCanvas.

Na dúvida entre conter e ousar, ouse. Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
