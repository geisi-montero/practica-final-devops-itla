#!/usr/bin/env node
// Revisa /health y /alerts de una instancia en ejecución. Sale con código 1 si hay problemas.
// Uso: node scripts/check-alerts.js [http://localhost:3000]
const base = process.argv[2] || process.env.APP_URL || 'http://localhost:3000';

async function main() {
  const health = await fetch(`${base}/health`);
  if (!health.ok) throw new Error(`/health respondió ${health.status}`);
  const alertas = await (await fetch(`${base}/alerts`)).json();
  if (alertas.estado !== 'ok') {
    console.error('ALERTA:', JSON.stringify(alertas.activas, null, 2));
    process.exit(1);
  }
  console.log('OK: servicio sano y sin alertas activas');
}

main().catch(err => { console.error('FALLO:', err.message); process.exit(1); });
