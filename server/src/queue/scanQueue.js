const { Queue } = require('bullmq');
const { getRedisConnection } = require('../config/redis');

const QUEUE_NAME = 'headerguard-scans';
let scanQueue = null;
let customEnqueuer = null;

function getScanQueue() {
  if (!scanQueue) {
    scanQueue = new Queue(QUEUE_NAME, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 500,
        removeOnFail: 500
      }
    });
  }
  return scanQueue;
}

function setCustomEnqueuer(fn) {
  customEnqueuer = fn;
}

async function enqueueScanJob(scanId) {
  if (customEnqueuer) {
    return customEnqueuer(scanId);
  }
  const queue = getScanQueue();
  return queue.add('scan-url', { scanId: String(scanId) });
}

module.exports = {
  QUEUE_NAME,
  getScanQueue,
  setCustomEnqueuer,
  enqueueScanJob
};
