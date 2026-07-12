/**
 * Example words used to populate the Patricia tree during demos.
 */
export const EXAMPLE_WORDS = Object.freeze([
  'casa',
  'casal',
  'casaco',
  'casinha',
  'casulo',
  'cama',
  'camelo',
  'caminho',
  'computador',
  'computação',
  'compilador',
]);

/**
 * Loads the example dataset into the provided tree.
 * @param {{clear: Function, insert: Function}} tree
 * @returns {{logs: string[], summary: string}}
 */
export function loadExamples(tree) {
  const logs = ['Carregando exemplos.'];
  tree.clear();
  logs.push('Árvore limpa para receber o conjunto de exemplos.');

  EXAMPLE_WORDS.forEach((word) => {
    const result = tree.insert(word);
    logs.push(...result.logs);
  });

  logs.push(`Conjunto de exemplos carregado com ${EXAMPLE_WORDS.length} palavras.`);

  return {
    logs,
    summary: 'Conjunto de exemplos carregado.',
  };
}