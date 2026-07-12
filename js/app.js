import { PatriciaTree } from './patricia.js';
import { computeLayout } from './layout.js';
import { OperationLogger, formatLogLine } from './logger.js';
import { EXAMPLE_WORDS, loadExamples } from './examples.js';
import { renderTree, setSVGRoot } from './renderer.js';

const tree = new PatriciaTree();
const logger = new OperationLogger();

const elements = {
  input: document.getElementById('word-input'),
  insertBtn: document.getElementById('insert-btn'),
  searchBtn: document.getElementById('search-btn'),
  removeBtn: document.getElementById('remove-btn'),
  examplesBtn: document.getElementById('examples-btn'),
  clearBtn: document.getElementById('clear-btn'),
  svg: document.getElementById('tree-svg'),
  status: document.getElementById('tree-status'),
  lastOperation: document.getElementById('last-operation'),
  logList: document.getElementById('log-list'),
  nodeLabel: document.getElementById('node-label'),
  nodeChildren: document.getElementById('node-children'),
  nodeTerminal: document.getElementById('node-terminal'),
  statWords: document.getElementById('stat-words'),
  statNodes: document.getElementById('stat-nodes'),
  statHeight: document.getElementById('stat-height'),
  statLeaves: document.getElementById('stat-leaves'),
};

let selectedNode = null;
let highlightedNodeIds = new Set();

/**
 * Updates the tree statistics section.
 * @returns {void}
 */
function updateStats() {
  const stats = tree.getStats();
  elements.statWords.textContent = String(stats.words);
  elements.statNodes.textContent = String(stats.nodes);
  elements.statHeight.textContent = String(stats.height);
  elements.statLeaves.textContent = String(stats.leaves);
}

/**
 * Refreshes the node details panel with the selected node.
 * @returns {void}
 */
function updateSelectedNodePanel() {
  if (!selectedNode) {
    elements.nodeLabel.textContent = '-';
    elements.nodeChildren.textContent = '-';
    elements.nodeTerminal.textContent = '-';
    return;
  }

  elements.nodeLabel.textContent = selectedNode.label || '(raiz)';
  elements.nodeChildren.textContent = String(selectedNode.children.length);
  elements.nodeTerminal.textContent = selectedNode.isTerminal ? 'Sim' : 'Não';
}

/**
 * Renders the operation log panel.
 * @returns {void}
 */
function renderLog() {
  const entries = logger.getEntries();
  elements.logList.replaceChildren();

  if (entries.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'is-muted';
    emptyItem.textContent = 'O log aparecerá aqui.';
    elements.logList.appendChild(emptyItem);
    return;
  }

  entries.forEach((entry) => {
    const item = document.createElement('li');
    item.textContent = formatLogLine(entry);
    elements.logList.appendChild(item);
  });
}

/**
 * Redraws the SVG tree and syncs the text panels.
 * @param {Set<number>} [nodeIds]
 * @returns {void}
 */
function refreshView(nodeIds = new Set()) {
  highlightedNodeIds = nodeIds;
  const layout = computeLayout(tree.root);
  renderTree(layout, {
    highlightedNodeIds,
    selectedNodeId: selectedNode?.id ?? null,
    onNodeClick: handleNodeClick,
  });

  updateStats();
  updateSelectedNodePanel();
  elements.lastOperation.textContent = logger.getLastEntry();
  elements.status.textContent = tree.getStats().words > 0 ? 'Árvore atualizada' : 'Árvore vazia';
  renderLog();
}

/**
 * Adds operation logs to the logger and refreshes the view.
 * @param {string[]} logs
 * @param {string|null} message
 * @param {Set<number>} nodeIds
 * @returns {void}
 */
function commitOperation(logs, message, nodeIds = new Set()) {
  logger.addMany(logs);
  if (message) {
    logger.add(message);
  }
  refreshView(nodeIds);
}

/**
 * Returns the normalized word typed by the user.
 * @returns {string}
 */
function readInputWord() {
  return elements.input.value.trim().toLowerCase();
}

/**
 * Handles node selection from the renderer.
 * @param {import('./patricia.js').PatriciaNode} node
 * @returns {void}
 */
function handleNodeClick(node) {
  selectedNode = node;
  refreshView(highlightedNodeIds);
}

/**
 * Executes an insertion using the current input value.
 * @returns {void}
 */
function handleInsert() {
  const word = readInputWord();
  const result = tree.insert(word);
  selectedNode = null;
  commitOperation(result.logs, result.message);
}

/**
 * Executes a search and highlights the visited nodes.
 * @returns {void}
 */
function handleSearch() {
  const word = readInputWord();
  const result = tree.search(word);
  const nodeIds = new Set(result.visitedNodes.map((node) => node.id));
  selectedNode = result.found ? (result.visitedNodes[result.visitedNodes.length - 1] ?? null) : null;
  commitOperation(result.logs, result.message, nodeIds);
}

/**
 * Executes a removal using the current input value.
 * @returns {void}
 */
function handleRemove() {
  const word = readInputWord();
  const result = tree.remove(word);
  selectedNode = null;
  commitOperation(result.logs, result.message);
}

/**
 * Replaces the tree contents with the predefined example set.
 * @returns {void}
 */
function handleExamples() {
  selectedNode = null;
  const result = loadExamples(tree);
  logger.addMany(result.logs);
  logger.add(`${EXAMPLE_WORDS.length} palavras de exemplo aplicadas.`);
  refreshView();
}

/**
 * Clears the tree and appends a log entry to the history.
 * @returns {void}
 */
function handleClear() {
  tree.clear();
  selectedNode = null;
  logger.add('Árvore limpa.');
  refreshView();
}

/**
 * Registers all button and keyboard events.
 * @returns {void}
 */
function bindEvents() {
  elements.insertBtn.addEventListener('click', handleInsert);
  elements.searchBtn.addEventListener('click', handleSearch);
  elements.removeBtn.addEventListener('click', handleRemove);
  elements.examplesBtn.addEventListener('click', handleExamples);
  elements.clearBtn.addEventListener('click', handleClear);

  elements.input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      handleInsert();
    }
  });
}

/**
 * Initializes the application state and renders the empty tree.
 * @returns {void}
 */
function initializeApp() {
  setSVGRoot(elements.svg);
  bindEvents();
  logger.add('Aplicação inicializada.');
  refreshView();
}

initializeApp();