# Preferências do dono

Aqui fica o que o dono escolheu entre duas versões da mesma página. Com isso se mede quanto a nota e o juiz visual concordam com o gosto dele.

## De onde vêm os pares

Cada par são as capturas de antes e depois da **mesma página e largura**, na **mesma corrida**. As capturas ficam em `saida/evolucao/<site>/<corrida>/`, uma pasta por medição (a linha de base é `inicial`; cada wave medida tem a sua), com nomes como `<rota>-<código>-1440.png`. O "antes" de uma wave é a medição anterior a ela.

1. Copie as duas imagens para uma pasta sua, em WebP pequeno, com nome único (`p01-antes.webp`, `p01-depois.webp`). Exemplo: `ffmpeg -i captura.png -vf "scale='min(960,iw)':-2" -quality 75 p01-antes.webp`.
2. Acrescente o par ao `pares.json` e apague os dois de exemplo.

No git, esta pasta vai até 5 MB. O que passar disso fica fora do repositório, com o hash no `pares.json`.

## Formato do `pares.json`

Uma lista. Um par:

```json
{
  "id": "p01",
  "pagina": "https://site.com/precos",
  "largura": 1440,
  "antes": "imagens/p01-antes.webp",
  "depois": "imagens/p01-depois.webp",
  "escolha": null,
  "nota": "depois",
  "juiz": null,
  "hash": { "antes": "sha256:...", "depois": "sha256:..." }
}
```

- `escolha`: do dono (`antes`, `depois` ou `empate`). Deixe `null`; a página preenche.
- `nota`: para onde a nota apontou (`antes`, `depois` ou `empate`). Use `empate` quando a diferença cabe no ruído da medição.
- `juiz`: a resposta do juiz (`antes`, `depois`, `empate` ou `nao-mexer`, que conta como empate), tirada de `registro.juiz.preferida` da wave. Sem juiz, `null`.
- `exemplo`: `true` só nos pares fictícios, que podem ser marcados sem imagem.

## Como marcar

1. Abra `marcar.html` no navegador, direto do disco.
2. Escolha o `pares.json` e, de uma vez, todas as imagens. A página casa cada uma pelo nome do arquivo.
3. Clique em "Começar a marcar". Os pares vêm em ordem sorteada, sem dizer qual é o antes. A página mostra a versão A e a versão B; a seta esquerda escolhe a A, a seta direita a B, e a barra de espaço marca empate.
4. Clique em "Baixar pares.json" e substitua o arquivo. Pares já marcados não voltam; para refazer, ponha `null` em `escolha`.

## Como calcular e ler

```
node src/cli.mjs calibrar avaliacoes/preferencias/pares.json
```

Sai um resultado para a nota e outro para o juiz:

- `n`: pares que entraram na conta.
- `concordancia`: fração em que a fonte escolheu o mesmo que o dono.
- `kappa`: concordância descontado o acaso. Zero é chute; 1 é acordo total; `null` quando não dá para calcular.
- `intervalo`: faixa de 95% (Wilson) da concordância. Faixa larga pede mais pares; decida olhando o limite de baixo.
- `semDado`: pares sem escolha do dono ou sem resposta da fonte.

## Quando o resultado vale

- A prova que decide se o juiz entra no laço pede **pelo menos 20 pares de páginas reais** marcados pelo dono, em ordem sorteada e com a opção "empate".
- `exploratorio.json` lista 16 imagens (9 aprovadas, 7 recusadas) de `skills/direcao-de-arte/referencias/`. São figuras de aula, e não páginas: servem só de primeira leitura do juiz.
- Refaça a calibração quando mudar o modelo executor ou o juiz.
