const { request } = require('undici');
const env = require('../config/env');

async function predictScan(features) {
  try {
    const res = await request(`${env.mlServiceUrl}/predict`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ features }),
      headersTimeout: 5000,
      bodyTimeout: 5000
    });
    if (res.statusCode >= 400) return null;
    return await res.body.json();
  } catch {
    return null;
  }
}

async function triggerTraining(payload) {
  const res = await request(`${env.mlServiceUrl}/train`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    headersTimeout: 10000,
    bodyTimeout: 60000
  });
  const data = await res.body.json();
  if (res.statusCode >= 400) {
    const err = new Error(data.detail || 'ML service training error');
    err.status = res.statusCode;
    throw err;
  }
  return data;
}

async function fetchModelComparison() {
  try {
    const res = await request(`${env.mlServiceUrl}/models/compare`, {
      method: 'GET',
      headersTimeout: 5000,
      bodyTimeout: 5000
    });
    if (res.statusCode >= 400) return null;
    return await res.body.json();
  } catch {
    return null;
  }
}

module.exports = {
  predictScan,
  triggerTraining,
  fetchModelComparison
};
