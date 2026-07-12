# Patricia Tree Visualizer

Aplicação web didática para visualizar uma Árvore Patrícia (Patricia Tree / Compressed Trie) em SVG, com inserção, busca, remoção, limpeza, exemplos automáticos, estatísticas e log textual das operações.

## Demonstração

Projeto pensado como um pequeno "VisuAlgo" para apresentação universitária sobre Estruturas de Dados, com foco em legibilidade da estrutura e separação clara de responsabilidades.

## Funcionalidades

- Inserir palavras individualmente.
- Buscar palavras com destaque visual do caminho percorrido.
- Remover palavras com rebalanceamento da árvore.
- Limpar toda a árvore.
- Carregar um conjunto de exemplos com um clique.
- Exibir estatísticas da árvore.
- Registrar um log textual das operações.
- Mostrar informações do nó ao clicar nele.

## Estrutura dos arquivos

```text
patricia-visualizer/
index.html
css/
    style.css
js/
    app.js
    patricia.js
    renderer.js
    layout.js
    logger.js
    examples.js
README.md
```

- `index.html`: marcação principal da interface.
- `css/style.css`: tema escuro, responsivo e estilo dos painéis.
- `js/patricia.js`: implementação independente da Patricia Tree.
- `js/layout.js`: cálculo automático do posicionamento dos nós.
- `js/renderer.js`: desenho do SVG a partir das coordenadas calculadas.
- `js/logger.js`: histórico textual das operações.
- `js/examples.js`: conjunto de palavras para demonstração.
- `js/app.js`: integração entre interface, árvore, layout e renderer.

## Como executar localmente

Por usar módulos ES6, abra a aplicação por um servidor local.

### Opção 1: Live Server no VS Code

1. Abra a pasta `patricia-visualizer` no VS Code.
2. Clique com o botão direito em `index.html`.
3. Selecione `Open with Live Server`.

### Opção 2: Python

```bash
cd patricia-visualizer
python3 -m http.server 8000
```

Depois, acesse `http://localhost:8000`.

## Como publicar no GitHub Pages

1. Envie a pasta `patricia-visualizer` para um repositório no GitHub.
2. No repositório, vá em `Settings` > `Pages`.
3. Em `Build and deployment`, escolha a branch de publicação, normalmente `main`.
4. Defina a raiz do site como a pasta que contém este projeto ou copie os arquivos para a raiz do repositório.
5. Aguarde o GitHub Pages gerar a URL pública.

Se preferir manter o projeto dentro de uma subpasta, configure o link do site para apontar corretamente para `patricia-visualizer/`.

## Como a árvore funciona

A Patricia Tree aqui implementada é uma árvore compactada. Cada nó armazena:

- `label`
- `children`
- `isTerminal`

A lógica de inserção, busca e remoção fica isolada em `js/patricia.js`. O renderer não altera a árvore, apenas desenha a estrutura com base no layout calculado em `js/layout.js`.

## Capturas de tela

Adicionar depois as imagens finais do projeto, por exemplo:

- Tela inicial vazia.
- Exemplo com a árvore carregada.
- Busca com nós destacados.
- Nó selecionado exibindo detalhes.

## Licença

Este projeto é distribuído sob a licença MIT.

## Próximos ajustes sugeridos

- Inserir capturas reais da interface.
- Adicionar um conjunto maior de exemplos se necessário.
- Ajustar espaçamentos do layout para árvores muito grandes.