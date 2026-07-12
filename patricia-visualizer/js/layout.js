/**
 * Calculates the visual layout of a Patricia tree without mutating the tree.
 */
export class TreeLayout {
  /**
   * Creates a layout helper with fixed spacing and node dimensions.
   */
  constructor() {
    this.nodeHeight = 44;
    this.charWidth = 9.5;
    this.paddingX = 18;
    this.minNodeWidth = 64;
    this.siblingGap = 30;
    this.levelGap = 92;
    this.sidePadding = 42;
    this.topPadding = 28;
  }

  /**
   * Estimates the displayed width of a node label.
   * @param {string} label
   * @returns {number}
   */
  measureNodeWidth(label) {
    return Math.max(this.minNodeWidth, Math.ceil(label.length * this.charWidth) + this.paddingX * 2);
  }

  /**
   * Computes a full layout tree with coordinates for rendering.
   * @param {import('./patricia.js').PatriciaNode} root
   * @returns {{nodes: Array, edges: Array, width: number, height: number, root: object|null}}
   */
  computeLayout(root) {
    const nodes = [];
    const edges = [];
    const subtreeWidths = new Map();

    /**
     * Measures subtree widths bottom-up before assigning coordinates.
     * @param {import('./patricia.js').PatriciaNode} node
     * @returns {number}
     */
    const measureSubtree = (node) => {
      const nodeWidth = this.measureNodeWidth(node.label);

      if (node.children.length === 0) {
        subtreeWidths.set(node.id, nodeWidth);
        return nodeWidth;
      }

      const childWidths = node.children.map((child) => measureSubtree(child));
      const childrenWidth = childWidths.reduce((sum, value) => sum + value, 0)
        + this.siblingGap * Math.max(0, childWidths.length - 1);
      const subtreeWidth = Math.max(nodeWidth, childrenWidth);
      subtreeWidths.set(node.id, subtreeWidth);
      return subtreeWidth;
    };

    /**
     * Assigns coordinates top-down using the measured subtree widths.
     * @param {import('./patricia.js').PatriciaNode} node
     * @param {number} left
     * @param {number} depth
     * @returns {void}
     */
    const assignPositions = (node, left, depth) => {
      const subtreeWidth = subtreeWidths.get(node.id) ?? this.measureNodeWidth(node.label);
      const nodeWidth = this.measureNodeWidth(node.label);
      const x = left + subtreeWidth / 2;
      const y = this.topPadding + depth * this.levelGap;

      nodes.push({
        id: node.id,
        node,
        label: node.label,
        x,
        y,
        width: nodeWidth,
        height: this.nodeHeight,
        depth,
      });

      if (node.children.length === 0) {
        return;
      }

      const childWidths = node.children.map((child) => subtreeWidths.get(child.id) ?? this.measureNodeWidth(child.label));
      const childrenWidth = childWidths.reduce((sum, value) => sum + value, 0)
        + this.siblingGap * Math.max(0, childWidths.length - 1);
      let cursor = left + (subtreeWidth - childrenWidth) / 2;

      node.children.forEach((child, index) => {
        edges.push({ parent: node, child });
        assignPositions(child, cursor, depth + 1);
        cursor += childWidths[index] + this.siblingGap;
      });
    };

    const rootWidth = measureSubtree(root);
    assignPositions(root, this.sidePadding, 0);

    const visibleNodes = nodes.filter((entry) => entry.id !== root.id || entry.node.isTerminal || entry.node.children.length > 0);
    const maxDepth = visibleNodes.reduce((max, entry) => Math.max(max, entry.depth), 0);
    const width = Math.max(rootWidth + this.sidePadding * 2, 900);
    const height = this.topPadding + (maxDepth + 1) * this.levelGap + this.nodeHeight + 40;

    return {
      nodes,
      edges,
      width,
      height,
      root: nodes.find((entry) => entry.id === root.id) ?? null,
    };
  }
}

/**
 * Builds a layout for the provided tree root.
 * @param {import('./patricia.js').PatriciaNode} root
 * @returns {{nodes: Array, edges: Array, width: number, height: number, root: object|null}}
 */
export function computeLayout(root) {
  const layout = new TreeLayout();
  return layout.computeLayout(root);
}