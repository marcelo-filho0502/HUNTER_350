# Reconstrução procedural da Ducati 959 Panigale ABS MY2016

O configurador inicia a Ducati em Ducati Red, com rodas pretas e duas ponteiras sobrepostas no lado direito. O seletor também oferece escapamento inferior compacto e acabamento lateral em titânio como conceitos. O escapamento inferior troca a carenagem inferior vinculada. As peças continuam usando o renderizador WebGL do projeto.

## Evidência e calibração

| Fonte | Peça ou conjunto | Perspectiva | Confiança |
| --- | --- | --- | --- |
| Ducati Superbike MY2016, pp. 34–35 | Envelope, pneus, rodas, freios, direção, assento, transmissão e entre-eixos | Desenhos de frente e de perfil, tabela do fabricante | VERIFIED para valores cotados, DERIVED para conversões e ESTIMATED para contorno traçado |
| Ducati Superbike MY2016, pp. 36–37 | Flanco esquerdo, tampa do Superquadro, freio dianteiro, bengala, pedaleira e amortecedor | Lateral esquerda e detalhes | ESTIMATED para a forma |
| Ducati Superbike MY2016, pp. 38–39 | Tanque, rabeta, flanco, roda traseira e montagem europeia das ponteiras | Direita e direita oblíqua | ESTIMATED para a forma, VERIFIED para a configuração europeia |
| Ducati Photo, galeria EICMA 2015, fotos oficiais 1, 2, 4, 5, 9 e 10 | Faróis e contornos de admissão, encaixe do para-brisa, espelhos, assento, cockpit, rabeta, lanternas e sulcos | Frontal, laterais e traseira | ESTIMATED para a forma. As silhuetas com escapamento inferior servem às regiões compartilhadas entre mercados |
| Ducati Photo, mesma galeria, fotos oficiais 3 e 6 | Balança, suspensões, volume das carenagens e transições | Três quartos traseira direita e dianteira direita | ESTIMATED. A posição das ponteiras europeias vem do catálogo Ducati |
| OEM 020, grupo 4, revisão consultada no Bike Parts Ducati | Suporte frontal, conjunto óptico, condutor, cobertura e LCD | Explodido | VERIFIED para números OEM selecionados, ESTIMATED para a posição na malha |
| OEM 019, 027 e 028, Bike Parts Ducati e índice Partscatalog | Escapamento, subchassi e suspensão | Explodido e listas | Confirma a separação dos conjuntos. Dimensões locais UNKNOWN |
| Índice OEM D220-00016 | Cárter, distribuição, refrigeração, balança, carenagens, freios, tanques e assentos | Índice de explodidos | Índice útil para escopo. Parte dos diagramas isolados ficou indisponível |
| Superior, inferior e sem carenagens | Conjunto completo | Sem fotografia ortogonal dedicada verificada | ESTIMATED para a forma, UNKNOWN para dimensões locais |
| Três quartos esquerdos | Tanque, flanco, suspensão e rabeta | Evidência oblíqua parcial do catálogo | ESTIMATED. Perspectiva traseira esquerda dedicada ainda sem confirmação |

[Catálogo Ducati MY2016](https://asset.moto.it/pricelist/moto/5deab81aa84f9eec3f244d783e1e9e1d/ducati_my2016_sbk.pdf) · [Fotos originais Ducati publicadas pela Cycle World](https://www.cycleworld.com/2015/11/17/2016-ducati-959-panigale-and-hypermotard-939-motorcycle-review-first-look-photos-eicma-2015/) · [Bike Parts Ducati](https://www.bike-parts-ducati.com/ducati-motorcycle/Superbike/2016/959_Panigale_ABS/274) · [Partscatalog](https://partscatalog.eu/en/Ducati/OEM/Motorcycle-parts/superbike-2016-my16-superbike-959-panigale-abs-d220-00016)

No desenho da p. 34, a separação horizontal entre os centros dos eixos foi de aproximadamente 292 px no recorte inspecionado. Usando 1.431 mm, a escala de leitura foi de aproximadamente 4,9 mm/px. O contorno visível do nariz termina perto de X = +804 mm. A linha dos faróis fica aproximadamente na faixa Y = 670–770 mm conforme a posição lateral e a perspectiva do desenho. São estimativas do traço impresso. O desenho e as fotos foram usados em conjunto para reposicionar a frente, esculpir o tanque e localizar o rasgo lateral. A fotografia frontal acrescentou o contorno em U do para-brisa e a traseira mostrou os dois pares de ramos luminosos.

O [manifesto dimensional](../../src/model/motorcycles/panigale959/dimensions.js) usa milímetros para cotas lineares documentadas e metros para a malha. O [inventário de 72 componentes e conjuntos](../../src/model/motorcycles/panigale959/partManifest.js) registra o número OEM quando confirmado, o grupo do catálogo, o estado de implementação e a montagem de referência. Para itens agrupados, a posição é a do conjunto de montagem. O catálogo contém dezenas de diagramas e inúmeras fixações internas restantes para classificação individual. Permanecem sem verificação dimensional as espessuras de fábrica, montagens locais, curvaturas, posição e dimensões internas dos elementos ópticos, perfil do pneu sob carga e carcaças internas.

## Geometria e integração

- As linhas do nariz, a abertura de cada farol e os dutos derivam dos mesmos perfis transversais. Os dutos têm paredes recuadas. As lentes são superfícies transparentes na abertura, com componentes ópticos separados atrás delas. A base curva do para-brisa segue a flange frontal.
- A carenagem lateral utiliza patches de Coons e uma abertura longitudinal entre as duas superfícies pintadas. A seção inferior direita tem passagem aberta para o coletor. O tanque ganhou seções recalibradas e apoios. O banco do piloto recebe base e costuras configuráveis. A rabeta recebe fechamento inferior e lanternas com assinatura traseira.
- O motor ganhou cilindros externos em eixos perpendiculares, cabeçotes, tampas com ressaltos, mangueiras e uma caixa de ar. A refrigeração ganhou espessura, ventiladores e suportes. A traseira usa balança de dois braços, mola helicoidal no eixo local do Sachs, corrente em tangentes externas e dois raios de passo, coroa com 43 dentes e pinhão com 15.
- A montagem registra origem local, normal de contato, pai e tipo de movimento. Os pontos resolvidos alimentam o suporte frontal. Os outros conjuntos ainda combinam a hierarquia com coordenadas de modelagem. Em **Âncoras de montagem**, os traços turquesa marcam conexões fixas e os violetas marcam articulações ou movimento. O diagnóstico compara um subconjunto das interfaces modeladas, com tolerância de 1 mm.
- As ferramentas de inspeção incluem estúdio neutro, projeção ortográfica, Clay, Zebra, Wireframe, normais e vista sem carenagem. Os marcadores e a malha de linhas só entram nos buffers durante a inspeção correspondente.

Arquivos do modelo em `src/model/motorcycles/panigale959/`. Novos módulos `dimensions.js`, `partManifest.js`, `assembly.js`, `meshValidation.js` e `nose.js`. Os módulos de carroceria, tanque, ciclística, motor, óptica, superfícies e materiais foram revisados. A integração também alterou os metadados da Ducati, o painel de customização, opções da câmera, transformações de normais, buffers, renderização e os testes da plataforma.

## Comparações no navegador

| Vista | Antes | Depois |
| --- | --- | --- |
| Frontal ortográfica | [Antes](reconstrucao/antes-front.webp) | [Depois](reconstrucao/depois-front.webp) |
| Lateral direita ortográfica | [Antes](reconstrucao/antes-right.webp) | [Depois](reconstrucao/depois-right.webp) |
| Três quartos dianteira | [Antes](reconstrucao/antes-frontRight.webp) | [Depois](reconstrucao/depois-frontRight.webp) |
| Faróis | [Antes](reconstrucao/antes-headlamp.webp) | [Depois](reconstrucao/depois-headlamp.webp) |

- Ortográficas e vistas gerais. [Lateral esquerda](reconstrucao/depois-left-neutral.webp) · [Traseira](reconstrucao/depois-rear-neutral.webp) · [Superior](reconstrucao/depois-top-neutral.webp) · [Inferior](reconstrucao/depois-bottom-neutral.webp) · [Três quartos traseira](reconstrucao/depois-rearRight-neutral.webp)
- Close-ups. [Tanque](reconstrucao/depois-tank-neutral.webp) · [Motor](reconstrucao/depois-engineRight-mechanical.webp) · [Suspensão](reconstrucao/depois-suspension-mechanical.webp) · [Rabeta](reconstrucao/depois-tail-neutral.webp) · [Cockpit](reconstrucao/depois-cockpit-neutral.webp) · [Escapamento](reconstrucao/depois-muffler-neutral.webp)
- [Interface em viewport de 390 px](reconstrucao/depois-mobile.webp).
- Diagnósticos. [Sem carenagens](reconstrucao/depois-right-mechanical.webp) · [Clay](reconstrucao/depois-front-clay.webp) · [Zebra](reconstrucao/depois-frontRight-zebra.webp) · [Normais](reconstrucao/depois-headlamp-normals.webp) · [Wireframe](reconstrucao/depois-headlamp-wireframe.webp) · [Âncoras](reconstrucao/depois-right-anchors.webp)

## Limites de fidelidade

As capturas ainda mostram aproximações no perfil do nariz, na junção entre as laterais e a frente, no tratamento dos refletores, nas transições da rabeta, na escala dos sulcos dos pneus, no motor exposto, nas ponteiras e nos suportes. O manifesto identifica por conjunto os detalhes parciais, pendentes e ocultos. O trabalho entrega uma reconstrução procedural intermediária. A meta visual de configurador premium exigiria confirmação por fotografia calibrada em mais vistas, análise de tangência e curvatura nas junções, revisão de contato em toda a montagem e refinamento de detalhes externos e ópticos. Ainda faltam verificações gerais de interseção, continuidade G1/G2 e acabamento class-A.

## Medições

| Qualidade | Antes, histórico aproximado | Depois, triângulos exatos | Atributos de vértice | Geração CPU |
| --- | ---: | ---: | ---: | ---: |
| Baixa | 164.000 | 201.080 | 18,41 MiB | 1,50 s |
| Equilibrada | 185.000 | 242.464 | 22,20 MiB | 1,89 s |
| Alta | 212.000 | 274.112 | 25,10 MiB | 2,23 s |
| Ultra | 241.000 | 306.784 | 28,09 MiB | 4,63 s |

Uma execução por qualidade no Node, com todas as variantes de fábrica montadas, sem DOM. Os tempos incluem a geração da malha e excluem a transformação para medição. A memória indicada corresponde aos atributos do modelo base, sem ambiente, texturas, grafismo em canvas e buffers de inspeção. As contagens anteriores são as da documentação histórica. A qualidade Baixa ficou acima do orçamento inicial de 80 a 120 mil triângulos. Os valores de geração não medem FPS. A sessão usou SwiftShader, sem medição em GPU física.

A caixa envolvente da versão europeia mede **2.058,0 × 744,2 × 1.115,1 mm** (comprimento, largura, altura). O entre-eixos de 1.431 mm e o contato dos pneus com o piso são verificados por teste. A altura do assento é conferida na seção da ancoragem do piloto, com tolerância de 5 mm. Os testes também cobrem dados finitos, normais unitárias, triângulos de área positiva, encontro de interfaces em um subconjunto da montagem e tangência da trajetória de corrente.

## Validação executada

- `npm test` passou nos seis arquivos de teste. A suíte da Ducati tem nove casos, incluindo validação dimensional, triângulos degenerados, montagem, trajetória da corrente, variantes, presets, troca de plataforma e migração de configuração.
- `npm run build` e `git diff --check` passaram.
- No Brave local com SwiftShader, a rodada final confirmou Ducati → Hunter → Ducati com o Galpão Vintage preservado. Foram verificados o preset branco salvo, as três miniaturas do escapamento, a troca para o compacto, o reset para a montagem europeia, o controle do farol e o modo de freio da lanterna. A primeira rodada ficou aguardando a troca no estado “Preparando motocicleta…”. O visor passou a limitar a espera por quadros de animação quando o navegador os adia. A repetição do fluxo terminou sem exceções JavaScript.
- A captura em **390 px** usou a emulação do Brave. A compatibilidade visual foi conferida nessa largura. O desempenho e os gestos em um aparelho físico continuam sem medição.
