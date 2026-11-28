const crypto = require('crypto');

function anonymizeHostname(hostname, salt = 'headerguard-export-v1') {
  return crypto
    .createHmac('sha256', salt)
    .update(String(hostname || '').toLowerCase())
    .digest('hex')
    .slice(0, 16);
}

module.exports = { anonymizeHostname };
