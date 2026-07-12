/**
 * Represents a single Patricia tree node.
 */
export class PatriciaNode {
  /**
   * Creates a Patricia node with a label, terminal flag and children list.
   * @param {string} label
   * @param {boolean} isTerminal
   */
  constructor(label = '', isTerminal = false) {
    this.id = PatriciaNode.nextId += 1;
    this.label = label;
    this.children = [];
    this.isTerminal = isTerminal;
  }
}

PatriciaNode.nextId = 0;

/**
 * Implements a compressed Patricia tree independent from the UI.
 */
export class PatriciaTree {
  /**
   * Creates an empty Patricia tree with a root anchor node.
   */
  constructor() {
    this.root = new PatriciaNode('');
  }

  /**
   * Clears the tree back to its initial empty state.
   * @returns {void}
   */
  clear() {
    this.root.children = [];
    this.root.isTerminal = false;
  }

  /**
   * Normalizes a word before any tree operation.
   * @param {string} word
   * @returns {string}
   */
  normalizeWord(word) {
    return String(word ?? '').trim().toLowerCase();
  }

  /**
   * Computes the longest common prefix length between two strings.
   * @param {string} left
   * @param {string} right
   * @returns {number}
   */
  commonPrefixLength(left, right) {
    const limit = Math.min(left.length, right.length);
    let index = 0;

    while (index < limit && left[index] === right[index]) {
      index += 1;
    }

    return index;
  }

  /**
   * Finds the child index whose first character matches the word prefix.
   * @param {PatriciaNode} node
   * @param {string} word
   * @returns {number}
   */
  findChildIndex(node, word) {
    return node.children.findIndex((child) => child.label[0] === word[0]);
  }

  /**
   * Splits a node in place, preserving its existing children inside the suffix node.
   * @param {PatriciaNode} parent
   * @param {number} childIndex
   * @param {number} prefixLength
   * @param {string[]} logs
   * @returns {PatriciaNode}
   */
  splitNode(parent, childIndex, prefixLength, logs = []) {
    const node = parent.children[childIndex];
    const prefixLabel = node.label.slice(0, prefixLength);
    const suffixLabel = node.label.slice(prefixLength);
    const suffixNode = new PatriciaNode(suffixLabel, node.isTerminal);

    suffixNode.children = node.children;

    node.label = prefixLabel;
    node.isTerminal = false;
    node.children = [suffixNode];

    parent.children[childIndex] = node;
    logs.push(`Dividindo nó "${prefixLabel}${suffixLabel}" em "${prefixLabel}" e "${suffixLabel}".`);

    return node;
  }

  /**
   * Merges a unary non-terminal node with its only child.
   * @param {PatriciaNode} parent
   * @param {number} childIndex
   * @param {string[]} logs
   * @returns {PatriciaNode}
   */
  mergeNode(parent, childIndex, logs = []) {
    const node = parent.children[childIndex];

    if (node.isTerminal || node.children.length !== 1) {
      return node;
    }

    const onlyChild = node.children[0];
    const originalLabel = node.label;

    node.label += onlyChild.label;
    node.isTerminal = onlyChild.isTerminal;
    node.children = onlyChild.children;
    parent.children[childIndex] = node;
    logs.push(`Mesclando nó "${originalLabel}" com o filho "${onlyChild.label}".`);

    return node;
  }

  /**
   * Inserts a word into the Patricia tree.
   * @param {string} word
   * @returns {{success: boolean, message: string, logs: string[]}}
   */
  insert(word) {
    const normalized = this.normalizeWord(word);
    const logs = [];

    if (!normalized) {
      return { success: false, message: 'Digite uma palavra válida.', logs };
    }

    logs.push(`Inserindo "${normalized}".`);

    let parent = this.root;
    let remainder = normalized;

    while (true) {
      const childIndex = this.findChildIndex(parent, remainder);

      if (childIndex === -1) {
        const newNode = new PatriciaNode(remainder, true);
        parent.children.push(newNode);
        logs.push(`Criando novo ramo "${remainder}".`);
        return {
          success: true,
          message: `Palavra "${normalized}" inserida com sucesso.`,
          logs,
        };
      }

      const child = parent.children[childIndex];
      const commonLength = this.commonPrefixLength(child.label, remainder);

      if (commonLength === child.label.length && commonLength === remainder.length) {
        if (child.isTerminal) {
          logs.push(`A palavra "${normalized}" já existe na árvore.`);
          return {
            success: false,
            message: `A palavra "${normalized}" já existe na árvore.`,
            logs,
          };
        }

        child.isTerminal = true;
        logs.push(`Marcando nó "${child.label}" como fim de palavra.`);
        return {
          success: true,
          message: `Palavra "${normalized}" inserida com sucesso.`,
          logs,
        };
      }

      if (commonLength === child.label.length && commonLength < remainder.length) {
        logs.push(`Prefixo comum encontrado: "${child.label}".`);
        parent = child;
        remainder = remainder.slice(commonLength);
        continue;
      }

      if (commonLength > 0) {
        logs.push(`Prefixo comum encontrado: "${child.label.slice(0, commonLength)}".`);
        const splitNode = this.splitNode(parent, childIndex, commonLength, logs);
        remainder = remainder.slice(commonLength);

        if (!remainder) {
          splitNode.isTerminal = true;
          logs.push(`Marcando nó "${splitNode.label}" como fim de palavra.`);
        } else {
          splitNode.children.push(new PatriciaNode(remainder, true));
          logs.push(`Criando novo ramo "${remainder}".`);
        }

        return {
          success: true,
          message: `Palavra "${normalized}" inserida com sucesso.`,
          logs,
        };
      }

      const newNode = new PatriciaNode(remainder, true);
      parent.children.push(newNode);
      logs.push(`Criando novo ramo "${remainder}".`);
      return {
        success: true,
        message: `Palavra "${normalized}" inserida com sucesso.`,
        logs,
      };
    }
  }

  /**
   * Searches for a word and returns the visited path.
   * @param {string} word
   * @returns {{found: boolean, message: string, logs: string[], visitedNodes: PatriciaNode[]}}
   */
  search(word) {
    const normalized = this.normalizeWord(word);
    const logs = [];
    const visitedNodes = [];

    if (!normalized) {
      return {
        found: false,
        message: 'Digite uma palavra válida.',
        logs,
        visitedNodes,
      };
    }

    logs.push(`Buscando "${normalized}".`);

    let parent = this.root;
    let remainder = normalized;

    while (remainder) {
      const childIndex = this.findChildIndex(parent, remainder);

      if (childIndex === -1) {
        logs.push(`Nenhum ramo compatível com "${remainder}".`);
        return {
          found: false,
          message: `Palavra "${normalized}" não encontrada.`,
          logs,
          visitedNodes,
        };
      }

      const child = parent.children[childIndex];
      visitedNodes.push(child);
      logs.push(`Visitando "${child.label}".`);

      const commonLength = this.commonPrefixLength(child.label, remainder);

      if (commonLength < child.label.length) {
        logs.push(`Prefixo divergente em "${child.label}".`);
        return {
          found: false,
          message: `Palavra "${normalized}" não encontrada.`,
          logs,
          visitedNodes,
        };
      }

      if (commonLength === remainder.length) {
        if (child.isTerminal) {
          logs.push('Palavra encontrada.');
          return {
            found: true,
            message: `Palavra "${normalized}" encontrada.`,
            logs,
            visitedNodes,
          };
        }

        logs.push(`O caminho termina em "${child.label}", mas o nó não é terminal.`);
        return {
          found: false,
          message: `Palavra "${normalized}" não encontrada.`,
          logs,
          visitedNodes,
        };
      }

      parent = child;
      remainder = remainder.slice(commonLength);
    }

    logs.push('A busca terminou sem correspondência completa.');
    return {
      found: false,
      message: `Palavra "${normalized}" não encontrada.`,
      logs,
      visitedNodes,
    };
  }

  /**
   * Removes a word from the Patricia tree.
   * @param {string} word
   * @returns {{removed: boolean, message: string, logs: string[]}}
   */
  remove(word) {
    const normalized = this.normalizeWord(word);
    const logs = [];

    if (!normalized) {
      return { removed: false, message: 'Digite uma palavra válida.', logs };
    }

    logs.push(`Removendo "${normalized}".`);

    let parent = this.root;
    let remainder = normalized;
    const stack = [];

    while (remainder) {
      const childIndex = this.findChildIndex(parent, remainder);

      if (childIndex === -1) {
        logs.push(`Nenhum ramo compatível com "${remainder}".`);
        return {
          removed: false,
          message: `A palavra "${normalized}" não foi encontrada.`,
          logs,
        };
      }

      const child = parent.children[childIndex];
      const commonLength = this.commonPrefixLength(child.label, remainder);

      if (commonLength < child.label.length) {
        logs.push(`Prefixo divergente em "${child.label}".`);
        return {
          removed: false,
          message: `A palavra "${normalized}" não foi encontrada.`,
          logs,
        };
      }

      stack.push({ parent, index: childIndex });

      if (commonLength === remainder.length) {
        if (!child.isTerminal) {
          logs.push(`O nó "${child.label}" não é terminal.`);
          return {
            removed: false,
            message: `A palavra "${normalized}" não foi encontrada.`,
            logs,
          };
        }

        child.isTerminal = false;
        logs.push(`Marcando "${child.label}" como não terminal.`);
        break;
      }

      parent = child;
      remainder = remainder.slice(commonLength);
    }

    for (let index = stack.length - 1; index >= 0; index -= 1) {
      const { parent: currentParent, index: childIndex } = stack[index];

      while (true) {
        const currentNode = currentParent.children[childIndex];

        if (!currentNode) {
          break;
        }

        if (!currentNode.isTerminal && currentNode.children.length === 0) {
          logs.push(`Removendo folha "${currentNode.label}".`);
          currentParent.children.splice(childIndex, 1);
          break;
        }

        if (!currentNode.isTerminal && currentNode.children.length === 1) {
          this.mergeNode(currentParent, childIndex, logs);
          continue;
        }

        break;
      }
    }

    return {
      removed: true,
      message: `Palavra "${normalized}" removida com sucesso.`,
      logs,
    };
  }

  /**
   * Computes public statistics for the current tree.
   * @returns {{words: number, nodes: number, height: number, leaves: number}}
   */
  getStats() {
    const stats = {
      words: 0,
      nodes: 0,
      height: 0,
      leaves: 0,
    };

    const walk = (node, depth) => {
      if (node !== this.root) {
        stats.nodes += 1;

        if (node.isTerminal) {
          stats.words += 1;
        }

        if (node.children.length === 0) {
          stats.leaves += 1;
        }

        stats.height = Math.max(stats.height, depth);
      }

      node.children.forEach((child) => walk(child, depth + 1));
    };

    walk(this.root, 0);
    return stats;
  }
}