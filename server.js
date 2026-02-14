import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit:'2mb' }));

const DATA = path.join(__dirname, 'data');
const FILES = {
  playlists: path.join(DATA, 'playlists.json'),
  analytics: path.join(DATA, 'analytics.json'),
  checkins: path.join(DATA, 'checkins.json')
};

function ensure(){
  if(!fs.existsSync(DATA)) fs.mkdirSync(DATA);
  if(!fs.existsSync(FILES.playlists)) fs.writeFileSync(FILES.playlists, JSON.stringify({ default: {
    clinic: 'default',
    brand: { name: 'BiOOH' },
    qrUrl: 'https://biooh.link/checkin',
    ticker: ['Use o QR para check‑in e atualizar seus dados.','Anote 3 dúvidas para sua consulta.','Hidrate-se com pequenos goles.'],
    items: []
  }}, null, 2));
  if(!fs.existsSync(FILES.analytics)) fs.writeFileSync(FILES.analytics, '[]');
  if(!fs.existsSync(FILES.checkins)) fs.writeFileSync(FILES.checkins, '[]');
}
ensure();

function loadJson(file){ return JSON.parse(fs.readFileSync(file,'utf8')||'{}'); }
function saveJson(file, data){ fs.writeFileSync(file, JSON.stringify(data, null, 2)); }

app.get('/api/playlist', (req,res)=>{
  const clinic = (req.query.clinic||'default').toString();
  const db = loadJson(FILES.playlists);
  res.json(db[clinic] || db.default);
});

app.post('/api/playlist', (req,res)=>{
  const body = req.body || {};
  const db = loadJson(FILES.playlists);
  db[body.clinic||'default'] = body;
  saveJson(FILES.playlists, db);
  res.json({ ok:true });
});

app.post('/api/analytics', (req,res)=>{
  const arr = JSON.parse(fs.readFileSync(FILES.analytics,'utf8')||'[]');
  arr.push({ ...req.body, ts: Date.now() });
  fs.writeFileSync(FILES.analytics, JSON.stringify(arr));
  res.json({ ok:true });
});

app.post('/api/checkin', (req,res)=>{
  const arr = JSON.parse(fs.readFileSync(FILES.checkins,'utf8')||'[]');
  arr.push({ ...req.body, ts: Date.now() });
  fs.writeFileSync(FILES.checkins, JSON.stringify(arr));
  res.json({ ok:true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('BiOOH backend on http://localhost:'+PORT));
