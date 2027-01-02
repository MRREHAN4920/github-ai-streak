/**
 * Creates a high-performance async task queue with concurrency control and priority support.
 * Useful for managing API requests, image loading, or heavy computations without overwhelming the main thread or server.
 */
class PriorityTaskQueue {
  constructor(concurrency = 3) {
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  add(taskFn, priority = 0) {
    return new Promise((resolve, reject) => {
      this.queue.push({ taskFn, priority, resolve, reject });
      // Sort by priority descending (higher number = higher priority)
      this.queue.sort((a, b) => b.priority - a.priority);
      this._next();
    });
  }

  _next() {
    if (this.running >= this.concurrency || this.queue.length === 0) {
      return;
    }

    const { taskFn, resolve, reject } = this.queue.shift();
    this.running++;

    taskFn()
      .then(result => {
        this.running--;
        resolve(result);
        this._next();
      })
      .catch(error => {
        this.running--;
        reject(error);
        this._next();
      });
  }
}

/*
// Usage Example:

const queue = new PriorityTaskQueue(2); // Allow 2 concurrent tasks

const createMockApiTask = (id, delay) => {
  return () => new Promise(resolve => {
    console.log(`Task ${id} started`);
    setTimeout(() => {
      console.log(`Task ${id} finished`);
      resolve(`Result ${id}`);
    }, delay);
  });
};

// Add tasks with varying priorities
queue.add(createMockApiTask('Low Priority 1', 1000), 1);
queue.add(createMockApiTask('High Priority (Urgent)', 500), 10);
queue.add(createMockApiTask('Normal Priority', 800), 5);

// Even though 'Low Priority 1' was added first, 'High Priority' runs first.
*/
