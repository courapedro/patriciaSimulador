const SVG_NS = 'http://www.w3.org/2000/svg';

let svgRoot = null;

/**
 * Registers the SVG element used for rendering.
 * @param {SVGSVGElement} svgElement
 * @returns {void}
 */
export function setSVGRoot(svgElement) {
  svgRoot = svgElement;
}

/**
 * Clears all rendered SVG content.
 * @returns {void}
 */
export function clearSVG() {
  if (!svgRoot) {
    return;
  }

  svgRoot.replaceChildren();
}

/**
 * Draws a single edge between a parent node and a child node.
 * @param {{x: number, y: number, width: number, height: number}} parent
 * @param {{x: number, y: number, width: number, height: number}} child
 * @param {boolean} highlighted
 * @returns {SVGLineElement|null}
 */
export function drawEdge(parent, child, highlighted = false) {
  if (!svgRoot) {
    return null;
  }

  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', String(parent.x));
  line.setAttribute('y1', String(parent.y + parent.height / 2));
  line.setAttribute('x2', String(child.x));
  line.setAttribute('y2', String(child.y - child.height / 2));
  line.setAttribute('class', highlighted ? 'tree-edge is-highlighted' : 'tree-edge');

  svgRoot.appendChild(line);
  return line;
}

/**
 * Draws a single Patricia node using the layout coordinates.
 * @param {object} layoutNode
 * @param {{highlighted: boolean, selected: boolean, onClick?: Function}} options
 * @returns {SVGGElement|null}
 */
export function drawNode(layoutNode, options = {}) {
  if (!svgRoot) {
    return null;
  }

  const { highlighted = false, selected = false, onClick } = options;
  const group = document.createElementNS(SVG_NS, 'g');
  const x = layoutNode.x - layoutNode.width / 2;
  const y = layoutNode.y - layoutNode.height / 2;
  const isRootAnchor = layoutNode.label === '' && layoutNode.node.children.length > 0 && !layoutNode.node.isTerminal;

  group.setAttribute('class', ['tree-node', highlighted ? 'is-highlighted' : '', selected ? 'is-selected' : ''].filter(Boolean).join(' '));
  group.setAttribute('transform', `translate(${x}, ${y})`);

  if (isRootAnchor) {
    group.setAttribute('opacity', '0');
    group.style.pointerEvents = 'none';
  }

  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('rx', '12');
  rect.setAttribute('ry', '12');
  rect.setAttribute('width', String(layoutNode.width));
  rect.setAttribute('height', String(layoutNode.height));

  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', String(layoutNode.width / 2));
  text.setAttribute('y', String(layoutNode.height / 2 + 5));
  text.setAttribute('text-anchor', 'middle');
  text.textContent = layoutNode.label;

  group.appendChild(rect);
  group.appendChild(text);

  if (layoutNode.node.isTerminal) {
    const marker = document.createElementNS(SVG_NS, 'circle');
    marker.setAttribute('class', 'terminal-marker');
    marker.setAttribute('cx', String(layoutNode.width - 10));
    marker.setAttribute('cy', '10');
    marker.setAttribute('r', '5');
    group.appendChild(marker);
  }

  if (typeof onClick === 'function') {
    group.style.cursor = 'pointer';
    group.addEventListener('click', () => onClick(layoutNode.node));
  }

  svgRoot.appendChild(group);
  return group;
}

/**
 * Renders an entire Patricia tree from precomputed layout data.
 * @param {{nodes: Array, edges: Array, width: number, height: number}} layout
 * @param {{highlightedNodeIds?: Set<number>, selectedNodeId?: number|null, onNodeClick?: Function}} options
 * @returns {void}
 */
export function renderTree(layout, options = {}) {
  if (!svgRoot) {
    return;
  }

  clearSVG();

  const treeIsEmpty = layout
    && layout.root
    && layout.root.node
    && layout.root.node.label === ''
    && layout.root.node.children.length === 0
    && !layout.root.node.isTerminal;

  if (!layout || !layout.nodes || layout.nodes.length === 0 || treeIsEmpty) {
    const fallback = document.createElementNS(SVG_NS, 'text');
    fallback.setAttribute('x', '50%');
    fallback.setAttribute('y', '50%');
    fallback.setAttribute('text-anchor', 'middle');
    fallback.setAttribute('dominant-baseline', 'middle');
    fallback.setAttribute('class', 'empty-state-text');
    fallback.textContent = 'Adicione uma palavra para visualizar a árvore.';
    svgRoot.appendChild(fallback);
    return;
  }

  svgRoot.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
  svgRoot.setAttribute('preserveAspectRatio', 'xMidYMin meet');

  const highlightSet = options.highlightedNodeIds ?? new Set();

  layout.edges.forEach((edge) => {
    const parentLayout = layout.nodes.find((entry) => entry.id === edge.parent.id);
    const childLayout = layout.nodes.find((entry) => entry.id === edge.child.id);

    if (parentLayout && childLayout) {
      drawEdge(parentLayout, childLayout, highlightSet.has(parentLayout.id) && highlightSet.has(childLayout.id));
    }
  });

  const orderedNodes = [...layout.nodes].sort((left, right) => left.depth - right.depth || left.x - right.x);

  orderedNodes.forEach((layoutNode) => {
    drawNode(layoutNode, {
      highlighted: highlightSet.has(layoutNode.id),
      selected: options.selectedNodeId === layoutNode.id,
      onClick: options.onNodeClick,
    });
  });
}