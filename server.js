import express from 'express';
import session from 'express-session';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true }
}));

import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req,res)=> res.json({ ok:true, mode:'production-only' }));

// /v2/me 代理校验（可选）
app.post('/api/pi/me', async (req, res) => {
  try{
    const { accessToken } = req.body || {};
    if(!accessToken) return res.status(400).json({ error: 'missing accessToken' });
    const r = await fetch('https://api.minepi.com/v2/me', { headers: { 'Authorization': 'Bearer ' + accessToken } });
    const data = await r.json();
    if(!r.ok) return res.status(r.status).json(data);
    res.json({ ok: true, me: data });
  }catch(e){
    res.status(500).json({ error: e.message || String(e) });
  }
});

// U2A approve/complete
const PI_API = 'https://api.minepi.com/v2';
const PI_KEY = process.env.PI_SERVER_API_KEY || '';

app.post('/api/payments/approve', async (req, res) => {
  try{
    const { paymentId } = req.body || {};
    if(!paymentId) return res.status(400).json({ error: 'missing paymentId' });
    const r = await fetch(`${PI_API}/payments/${paymentId}/approve`, {
      method: 'POST',
      headers: { 'Authorization': 'Key ' + PI_KEY }
    });
    const text = await r.text();
    if(!r.ok) return res.status(r.status).send(text);
    res.json({ ok: true });
  }catch(e){
    res.status(500).json({ error: e.message || String(e) });
  }
});

app.post('/api/payments/complete', async (req, res) => {
  try{
    const { paymentId, txid } = req.body || {};
    if(!paymentId || !txid) return res.status(400).json({ error: 'missing paymentId/txid' });
    const r = await fetch(`${PI_API}/payments/${paymentId}/complete`, {
      method: 'POST',
      headers: { 'Authorization': 'Key ' + PI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ txid })
    });
    const text = await r.text();
    try{
      const data = JSON.parse(text);
      if(!r.ok) return res.status(r.status).json(data);
      return res.json({ ok:true, payment: data });
    }catch{
      if(!r.ok) return res.status(r.status).send(text);
      return res.send(text);
    }
  }catch(e){
    res.status(500).json({ error: e.message || String(e) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('🚀 Server running on http://localhost:' + PORT));
