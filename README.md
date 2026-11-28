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
| `src/environment/` | Cenários 3D, perfis de luz, mapas de reflexo, feixe e distribuição de partículas. |
| `src/features/camera/` | Enquadramentos, controles, transições e retomada de órbita, atualizados pelo loop do visualizador. |
| `src/features/customization/` | Validação e aplicação das escolhas, persistência e miniaturas. |
| `src/data/` | Catálogo de peças e acabamentos, especificações e legislação. |
| `src/ui/` | Componentes DOM em português e folha de estilos. |
| `tests/` | Testes Node de geometria, catálogos, acabamentos e persistência. |

## Alterar a motocicleta

As coordenadas são em metros. X positivo aponta para a frente, Y positivo para cima e Z representa a largura. Um ponto usado por mais de um conjunto, como um eixo ou o centro do farol, deve vir de `bikeAnchors.js`. Pontos específicos de uma peça podem ficar no próprio módulo.

### Geometria da Metro

O modelo inicial já usava lofts para tanque, banco e cárter, bandas para aros e discos perfurados, e perfis separados para os acessórios. O entre-eixos já era de 1,370 m. Os raios das rodas usavam faixas com normais independentes e a corrente usava um tubo contínuo com pinos decorativos.

A reconstrução usa a Metro da geração de lançamento com o grafismo Rebel Blue. O raio nominal dos pneus deriva do diâmetro do aro e da altura do flanco. As dimensões de 2,100 m de comprimento, 0,800 m de largura e 1,055 m de altura foram aplicadas à configuração original. A altura se refere ao conjunto sem retrovisores. A largura inclui os retrovisores originais e pode variar com o acessório escolhido. O catálogo foi usado também para comparar os perfis do tanque, do banco e do para-lama com os cubos alinhados. [Catálogo de lançamento da Royal Enfield](https://www.royalenfield.com/content/dam/royal-enfield/hunter-350/royal-enfield-hunter-350-technical-specifications-english.pdf)

O tanque usa seções transversais e longitudinais interpoladas. Os dois acabamentos encontram-se na mesma fronteira da superfície, e a inscrição acompanha a curvatura com um pequeno afastamento na direção da normal. A corrente é construída com trechos tangentes às coroas e elos espaçados ao longo do percurso. As dimensões e os acabamentos compartilhados são cobertos por `tests/geometry.test.js`.

Para adicionar uma peça fixa, escreva uma função de construção no conjunto adequado e chame-a em `createBike.js`. Por exemplo, uma carcaça pode usar `mesh(panelLoft(contorno, centro, anéis, lado), materials.trim, 0, 0, 0)`. Em `panelLoft`, cada anel informa a escala do contorno e a profundidade lateral. A tampa Hunter 350 mantém o emblema e o fecho ancorados à face.

Para modificar um acabamento, ajuste `model/materials/bikeMaterials.js`. Uma peça editável deve compartilhar a instância correspondente em `materials`, como `trim` para tampas e para-lamas. Uma superfície fixa com textura ou rugosidade própria pode usar outro material do mesmo módulo.

Para adicionar uma variante a uma categoria existente, registre seu identificador no catálogo em `data/modelParts.js` e implemente a geometria em `model/accessories/`. A miniatura é gerada a partir da malha. Uma categoria nova também precisa de um construtor em `createBike.js` e de um enquadramento em `features/camera/cameraPresets.js`.

## Alterar o estúdio

As ações de edição passam por `customizationController.js`. Inclua novas ações de edição ali e ligue-as à interface por meio da API pública do visualizador. O armazenamento usa a chave `garagem350.finishes.v1`, aceita índices de cores antigos e mantém as escolhas de acessórios no objeto `models`.

Cada cenário tem sua geometria e seu perfil em `src/environment/scenes/`. Registre novos cenários em `src/data/environmentCatalog.js`. O gerenciador carrega módulos sob demanda, reutiliza os dois ambientes após o primeiro carregamento e interpola a iluminação e os reflexos na troca. O visualizador salva ambiente, nível gráfico e modo de desfoque em `garagem350.viewer.v1`. Essa chave é independente das preferências de peças e cores.

Todas as geometrias, microtexturas, paisagens e mapas de reflexo dos cenários são gerados pelo projeto. As imagens WebP em `public/assets/environments/` são capturas dos próprios cenários no Garagem 350, reduzidas a 320 × 180. A ambientação usa iluminação analítica e mapas de radiância compactos. As sombras de contato e de janelas são aproximações procedurais.

O Estúdio Cinematográfico mantém o palco escuro e o feixe dourado. O Galpão Vintage usa alvenaria, madeira, concreto, metal pintado, couro e vidro com padrões em coordenadas do mundo, relevo de rejunte e variações de rugosidade. A arquitetura, o mobiliário, as placas, as microtexturas e as miniaturas foram produzidos pelo projeto. As referências visuais de materiais incluem [Brick Wall 001](https://polyhaven.com/a/brick_wall_001) e [Concrete Floor](https://polyhaven.com/a/concrete_floor), da Poly Haven. Nenhum mapa externo acompanha a aplicação.

No Galpão Vintage, o renderizador WebGL grava a cor do cenário e a profundidade linear em RGBA8. A caixa tridimensional das peças da moto é projetada no espaço da câmera para definir a faixa nítida. Um filtro gaussiano separável em resolução reduzida calcula o desfoque a partir da profundidade, rejeita amostras de superfícies muito afastadas umas das outras e reconstrói a imagem na resolução do canvas. Um passe apenas de profundidade repõe as oclusões da arquitetura antes da renderização nativa da moto, incluindo decalques e lentes. A poeira distante usa pontos ligeiramente maiores e de menor opacidade. Os passes de desfoque são dispensados no estúdio e no modo Desativado, e um framebuffer incompatível deixa a cena utilizável em foco direto.

Quando o ambiente salvo falha no carregamento inicial, o visor indica que abriu o Estúdio cinematográfico e registra a causa no console. A preferência original permanece salva até uma troca explícita, mesmo que o usuário mude a qualidade gráfica. Preferências de ambientes removidos migram para o estúdio, preservando as outras chaves.

Os perfis dos faróis ficam em `src/data/headlightProfiles.js`. Piso, paredes, poeira e feixes avaliam o campo óptico em coordenadas do mundo. Os reflexos usam o mapa do cenário e a rugosidade da superfície. A simulação não calcula mapas de oclusão do farol ou reflexos geométricos em tempo real.
