# Design System: Garagem 350

## Overview

Estúdio escuro de trabalho e apresentação. O volume, a pintura e as partes mecânicas da Hunter 350 concentram a atenção. A interface usa grafite levemente esverdeado e latão fosco, remetendo a metal e ferramentas de oficina.

## Colors

Fundo #151716, painel #1c1e1d, superfície elevada #262927, contorno #383d39, texto #f3f0e8, texto secundário #b8bcb6 e acento #d5bb8e. O latão assinala seleção, foco e ações prioritárias. As cores da moto têm tokens próprios.

## Typography

Barlow em todos os níveis. Nome da moto entre 28 e 48 px, subtítulos entre 20 e 24 px, controles entre 13 e 16 px. Peso e escala organizam a leitura. Corpo em caixa natural e numerais tabulares onde for necessário comparar valores.

## Layout

Escala de espaçamento de 4, 8, 12, 16, 24, 32 e 48 px. Cabeçalho de 60 px em desktop e 56 px em celular. Painel lateral de 280 a 360 px. Abaixo de 700 px, use uma gaveta com três alturas acionadas por botões, com rolagem independente. O modo apresentação amplia o palco. O canvas usa sua área efetiva para recalcular a projeção.

## Elevation & Depth

Uma camada opaca para o painel. Borda fina para separar regiões. O sombreado ambiental no palco apoia a leitura da moto. Diálogos usam fundo escurecido.

## Shapes

Raio padrão de 6 px, amostras circulares e controles mecânicos de 44 px. Miniaturas compartilham o enquadramento do gerador WebGL existente.

## Components

Cinco grupos levam a um seletor de peça e seus controles. Cores mostram apenas o nome selecionado na superfície principal. Modelos mostram a geometria, o nome e uma marca de seleção. A barra do palco mantém perspectiva, órbita, farol, ajustes e tela cheia. Diálogos nativos preservam Escape e o foco.

## Do's and Don'ts

- Responda de imediato em categorias, peças e teclado. O movimento de 100 ms aparece no pressionamento e o ajuste contextual entra em 150 ms. O modo de movimento reduzido desativa esses efeitos.
- Preserve os movimentos de câmera e o comportamento do farol. Mude o tamanho do palco uma vez por ação, mantendo a instância do WebGL.
- Evite nomes sob todas as amostras, controles duplicados, camadas de vidro, listas animadas em sequência e transições de tamanho sobre o canvas.
