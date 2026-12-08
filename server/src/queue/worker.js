const { Worker } = require('bullmq');
const env = require('../config/env');
const { connectDB } = require('../config/db');
const { getRedisConnection } = require('../config/redis');
const Scan = require('../models/Scan');
const Origin = require('../models/Origin');
const Batch = require('../models/Batch');
const Prediction = require('../models/Prediction');
const { safeFetch } = require('../scanner/safeFetch');
const { scanMultiPage } = require('../scanner/multiPage');
const { analyzeHeaders } = require('../engine');
const { predictScan } = require('../services/mlClient');
const { finishMonitorRun } = require('../controllers/monitorController');
const { QUEUE_NAME } = require('./scanQueue');

async function processScanJob(scanId, fetchOptions = {}) {
  const scan = await Scan.findById(scanId);
  if (!scan) {
    throw new Error(`Scan ${scanId} not found`);
  }

  const origin = await Origin.findById(scan.originId);
  if (origin && origin.optOut) {
    scan.status = 'failed';
    scan.progressStep = 'failed';
    scan.error = 'Target origin has opted out of scanning';
    await scan.save();
    return scan;
  }

  try {
    scan.status = 'running';
    scan.progressStep = 'connecting';
    await scan.save();

    const paths = Array.isArray(scan.requestedPaths) && scan.requestedPaths.length > 0
      ? scan.requestedPaths
      : ['/'];

    scan.progressStep = 'fetching';
    await scan.save();

    let primaryRes;
    let endpoints = [];
    let consistency = 1.0;
    let detectedLoginForm = Boolean(scan.hasLoginForm);

    if (paths.length > 1) {
      const multi = await scanMultiPage(scan.url, paths, fetchOptions);
      if (!multi.primary || multi.primary.error) {
        throw new Error(multi.primary?.error || 'Failed to fetch primary endpoint');
      }
      primaryRes = multi.primary;
      endpoints = multi.endpoints;
      consistency = multi.consistency;
      detectedLoginForm = detectedLoginForm || multi.anyLoginForm;
    } else {
      primaryRes = await safeFetch(scan.url, fetchOptions);
      endpoints = [
        {
          url: scan.url,
          finalUrl: primaryRes.finalUrl,
          statusCode: primaryRes.statusCode,
          redirectChain: primaryRes.redirectChain
        }
      ];
      detectedLoginForm = detectedLoginForm || primaryRes.hasLoginForm;
    }

    scan.progressStep = 'analyzing';
    await scan.save();

    const analysis = analyzeHeaders(primaryRes.headers, {
      isHttps: primaryRes.isHttps,
      httpsRedirectInfo: primaryRes.httpsRedirectInfo,
      applicability: scan.applicability || {},
      hasLoginForm: detectedLoginForm,
      redirectCount: primaryRes.redirectChain?.length || 0,
      consistency
    });

    scan.progressStep = 'scoring';
    await scan.save();

    scan.endpoints = endpoints;
    scan.redirectChain = primaryRes.redirectChain || [];
    scan.httpsRedirect = primaryRes.httpsRedirectInfo;
    scan.hasLoginForm = detectedLoginForm;
    scan.headersRaw = analysis.headersRaw;
    scan.parsed = analysis.parsed;
    scan.headerScores = analysis.headerScores;
    scan.score = analysis.score;
    scan.riskIndex = analysis.riskIndex;
    scan.riskClass = analysis.riskClass;
    scan.overrideReasons = analysis.overrideReasons;
    scan.findings = analysis.findings;
    scan.consistency = consistency;
    scan.features = analysis.features;
    scan.scannerVersion = analysis.scannerVersion;
    scan.rulesVersion = analysis.rulesVersion;
    scan.status = 'done';
    scan.progressStep = 'done';
    await scan.save();
    await finishMonitorRun(scan);

    await Prediction.findOneAndUpdate(
      { scanId: scan._id, modelName: 'rbsa' },
      {
        scanId: scan._id,
        modelName: 'rbsa',
        modelVersion: analysis.rbsaPrediction.modelVersion,
        classProbs: analysis.rbsaPrediction.classProbs,
        predictedClass: analysis.rbsaPrediction.predictedClass,
        explanation: analysis.rbsaPrediction.explanation
      },
      { upsert: true, new: true }
    );

    // Optional Phase 3 ML predictions when ML service is running
    const mlResult = await predictScan(analysis.features);
    if (mlResult && Array.isArray(mlResult.predictions)) {
      for (const pred of mlResult.predictions) {
        await Prediction.findOneAndUpdate(
          { scanId: scan._id, modelName: pred.modelName },
          {
            scanId: scan._id,
            modelName: pred.modelName,
            modelVersion: pred.modelVersion,
            classProbs: pred.classProbs,
            predictedClass: pred.predictedClass,
            explanation: pred.explanation || null
          },
          { upsert: true, new: true }
        );
      }
    }

    if (scan.batchId) {
      const remaining = await Scan.countDocuments({
        batchId: scan.batchId,
        status: { $in: ['queued', 'running'] }
      });
      if (remaining === 0) {
        await Batch.findByIdAndUpdate(scan.batchId, { status: 'done' });
      }
    }

    return scan;
  } catch (err) {
    scan.status = 'failed';
    scan.progressStep = 'failed';
    scan.error = err.message;
    await scan.save();
    await finishMonitorRun(scan);

    if (scan.batchId) {
      const remaining = await Scan.countDocuments({
        batchId: scan.batchId,
        status: { $in: ['queued', 'running'] }
      });
      if (remaining === 0) {
        await Batch.findByIdAndUpdate(scan.batchId, { status: 'done' });
      }
    }
    return scan;
  }
}

async function startWorker() {
  env.validateProductionEnv({ requireJwt: false });
  await connectDB();
  const worker = new Worker(
    QUEUE_NAME,
    async (job) => processScanJob(job.data.scanId),
    {
      connection: getRedisConnection(),
      concurrency: 4
    }
  );

  worker.on('completed', (job) => {
    console.log(`[worker] Completed scan job ${job.id}`);
  });
  worker.on('failed', (job, err) => {
    console.error(`[worker] Failed scan job ${job?.id}: ${err.message}`);
  });
  console.log('[worker] HeaderGuard scanner worker listening...');
  return worker;
}

if (require.main === module) {
  startWorker().catch((err) => {
    console.error('[worker] Startup error:', err);
    process.exit(1);
  });
}

module.exports = {
  processScanJob,
  startWorker
};
