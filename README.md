# Garagem Hunter 350

Configurador 3D da Royal Enfield Hunter 350 Metro. O modelo é procedural e permite experimentar acabamentos e acessórios no navegador. Os acessórios são simulações estéticas.

## Desenvolvimento

O projeto usa JavaScript com módulos ES, WebGL 1, Canvas 2D para grafismos e miniaturas e Vite. Use uma versão do Node.js compatível com Vite 8, como Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

A página carrega `src/main.js`. O build gera `dist/`.

## Arquitetura

| Caminho | Responsabilidade |
| --- | --- |
| `src/model/` | Montagem e ancoragens compartilhadas. `body/`, `mechanical/` e `cockpit/` constroem os conjuntos fixos. `accessories/` constrói os modelos substituíveis. `materials/` mantém as superfícies compartilhadas e `shared/` os utilitários de montagem. |
| `src/renderer/` | Geometria genérica, transformação de malhas, buffers, texturas, shaders e passes WebGL. `createViewer.js` integra esses módulos e expõe a API para o estúdio. |
| `src/environment/` | Mapa de reflexos, modos de iluminação, feixe e distribuição de partículas. |
| `src/features/camera/` | Enquadramentos, controles, transições e retomada de órbita, atualizados pelo loop do visualizador. |
| `src/features/customization/` | Validação e aplicação das escolhas, persistência e miniaturas. |
| `src/data/` | Catálogo de peças e acabamentos, especificações e legislação. |
| `src/ui/` | Componentes DOM em português e folha de estilos. |
| `tests/` | Testes Node de geometria, catálogos, acabamentos e persistência. |

## Alterar a motocicleta

As coordenadas são em metros. X positivo aponta para a frente, Y positivo para cima e Z representa a largura. Um ponto usado por mais de um conjunto, como um eixo ou o centro do farol, deve vir de `bikeAnchors.js`. Pontos específicos de uma peça podem ficar no próprio módulo.

Para adicionar uma peça fixa, escreva uma função de construção no conjunto adequado e chame-a em `createBike.js`. Por exemplo, uma carcaça pode usar `mesh(panelLoft(contorno, centro, anéis, lado), materials.trim, 0, 0, 0)`. Em `panelLoft`, cada anel informa a escala do contorno e a profundidade lateral. A tampa Hunter 350 mantém o emblema e o fecho ancorados à face.

Para modificar um acabamento, ajuste `model/materials/bikeMaterials.js`. Uma peça editável deve compartilhar a instância correspondente em `materials`, como `trim` para tampas e para-lamas. Uma superfície fixa com textura ou rugosidade própria pode usar outro material do mesmo módulo.

Para adicionar uma variante a uma categoria existente, registre seu identificador no catálogo em `data/modelParts.js` e implemente a geometria em `model/accessories/`. A miniatura é gerada a partir da malha. Uma categoria nova também precisa de um construtor em `createBike.js` e de um enquadramento em `features/camera/cameraPresets.js`.

## Alterar o estúdio

As ações de edição passam por `customizationController.js`. Inclua novas ações de edição ali e ligue-as à interface por meio da API pública do visualizador. O armazenamento usa a chave `garagem350.finishes.v1`, aceita índices de cores antigos e mantém as escolhas de acessórios no objeto `models`.

Para mudar a luz, ajuste `environment/studioLighting.js`. A distribuição do feixe e da poeira fica em `environment/atmosphere.js`. A ordem dos passes e o estado WebGL ficam em `renderer/sceneRenderer.js`. Use o loop existente em `createViewer.js` para atualizações de câmera ou ambiente.

O botão de farol ao lado do seletor de estúdio controla uma luz na cena. Cada
variante tem perfil próprio em `environment/headlightBeam.js`. O feixe usa
fatias translúcidas amostradas em coordenadas do estúdio. O teste de profundidade
oculta a dispersão e a poeira atrás da moto em relação à câmera. A simulação
não calcula mapas de sombra do farol nem a distribuição certificada de um
conjunto óptico real.
