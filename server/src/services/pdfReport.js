const PDFDocument = require('pdfkit');

function buildScanPdfBuffer(scan) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).fillColor('#0f172a').text('HeaderGuard Security Header Report');
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#475569').text(`Generated: ${new Date().toISOString()}`);
    doc.text(`Target URL: ${scan.url}`);
    doc.text(`Scan ID: ${scan._id}`);
    doc.text(`Rules Version: ${scan.rulesVersion || 'rbsa-1.0.0'}`);
    doc.moveDown(0.8);

    // Summary Box
    doc
      .fontSize(14)
      .fillColor('#0f172a')
      .text(`Security Score: ${scan.score ?? 0}/100   |   Risk Index: ${scan.riskIndex ?? 100}   |   Risk Level: ${String(scan.riskClass || 'unknown').toUpperCase()}`);
    if (typeof scan.consistency === 'number') {
      doc.fontSize(10).fillColor('#334155').text(`Multi-page Header Consistency: ${Math.round(scan.consistency * 100)}%`);
    }
    doc.moveDown(0.8);

    // Disclaimer
    doc
      .fontSize(9)
      .fillColor('#991b1b')
      .text(
        'DISCLAIMER: This HTTP security header score reflects response header configuration only. It is NOT a full web application security test, penetration test, or vulnerability audit.'
      );
    doc.moveDown(1);

    // Per-Header Scores
    doc.fontSize(13).fillColor('#0f172a').text('Header Check Scores');
    doc.moveDown(0.4);
    const headerScores = scan.headerScores || {};
    for (const [key, val] of Object.entries(headerScores)) {
      const label = val === null ? 'Not Applicable' : `${Math.round(val * 100)}% (q=${val})`;
      doc.fontSize(10).fillColor('#1e293b').text(`• ${key}: ${label}`);
    }
    doc.moveDown(0.8);

    // Findings
    doc.fontSize(13).fillColor('#0f172a').text('Ranked Findings & Remediations');
    doc.moveDown(0.4);
    const findings = scan.findings || [];
    if (findings.length === 0) {
      doc.fontSize(10).fillColor('#166534').text('No header findings detected. All evaluated checks passed.');
    } else {
      for (const f of findings) {
        doc
          .fontSize(11)
          .fillColor('#0f172a')
          .text(`[${String(f.severity || '').toUpperCase()}] ${f.title} (${f.header})`);
        doc.fontSize(9).fillColor('#475569').text(`Evidence: ${f.evidence || '(missing)'}`);
        doc.fontSize(9).fillColor('#334155').text(`Why: ${f.why}`);
        doc.fontSize(9).fillColor('#0f766e').text(`Fix: ${f.fix}`);
        doc.moveDown(0.5);
      }
    }

    doc.end();
  });
}

module.exports = { buildScanPdfBuffer };
