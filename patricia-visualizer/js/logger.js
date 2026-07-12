/**
 * Stores and exposes a textual log of the tree operations.
 */
export class OperationLogger {
  /**
   * Creates an empty logger.
   */
  constructor() {
    this.entries = [];
  }

  /**
   * Adds a new log message.
   * @param {string} message
   * @returns {void}
   */
  add(message) {
    this.entries.push(String(message));
  }

  /**
   * Adds multiple messages to the log.
   * @param {string[]} messages
   * @returns {void}
   */
  addMany(messages) {
    messages.forEach((message) => this.add(message));
  }

  /**
   * Clears every stored log entry.
   * @returns {void}
   */
  clear() {
    this.entries = [];
  }

  /**
   * Returns the log entries in reverse chronological order.
   * @returns {string[]}
   */
  getEntries() {
    return [...this.entries].reverse();
  }

  /**
   * Returns the most recent log entry.
   * @returns {string}
   */
  getLastEntry() {
    return this.entries[this.entries.length - 1] ?? 'Nenhuma operação realizada ainda.';
  }
}

/**
 * Creates a normalized log line for UI use.
 * @param {string} line
 * @returns {string}
 */
export function formatLogLine(line) {
  return String(line);
}