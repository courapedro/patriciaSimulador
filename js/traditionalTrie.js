/**
 * Represents a single node in a traditional trie.
 */
class TraditionalTrieNode {
  constructor() {
    this.children = new Map();
    this.isTerminal = false;
  }
}

/**
 * Implements a traditional trie for comparison with the Patricia tree.
 */
export class TraditionalTrie {
  constructor() {
    this.root = new TraditionalTrieNode();
  }

  clear() {
    this.root = new TraditionalTrieNode();
  }

  normalizeWord(word) {
    return String(word ?? '').trim().toLowerCase();
  }

  insert(word) {
    const normalized = this.normalizeWord(word);

    if (!normalized) {
      return false;
    }

    let node = this.root;

    for (const character of normalized) {
      if (!node.children.has(character)) {
        node.children.set(character, new TraditionalTrieNode());
      }

      node = node.children.get(character);
    }

    if (node.isTerminal) {
      return false;
    }

    node.isTerminal = true;
    return true;
  }

  buildFromWords(words) {
    this.clear();

    words.forEach((word) => {
      this.insert(word);
    });
  }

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

        if (node.children.size === 0) {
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
