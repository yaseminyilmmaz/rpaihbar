const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'] 
}));

app.use(bodyParser.json());

let ihbarlar = [];

app.get('/', (req, res) => {
    res.send('İhbarNet Backend Çalışıyor!');
});

app.get('/api/ihbarlar', (req, res) => {
    res.status(200).json({
        success: true,
        ihbarlar: ihbarlar.sort((a, b) => new Date(b.tarih) - new Date(a.tarih))
    });
});

app.post('/api/ihbarlar', (req, res) => {
    console.log('Front-endden POST isteği geldi.');
    const { 
        kisiAd, kisiTC, kisiTel, ihbarTuru, ihbarBaslik, ihbarAciklama, 
        ilce, mahalle, adres, photo, video, lat, lng, gizli 
    } = req.body;

    const yeniIhbar = {
        id: ihbarlar.length > 0 ? Math.max(...ihbarlar.map(i => i.id)) + 1 : 1,
        kisiAd,
        kisiTC,
        kisiTel,
        ihbarTuru,
        ihbarBaslik,
        ihbarAciklama,
        ilce,
        mahalle,
        adres,
        photo,
        video,
        lat,
        lng,
        gizli,
        durum: 'Yeni', 
        tarih: new Date().toISOString()
    };

    ihbarlar.push(yeniIhbar);

    res.status(201).json({ 
        success: true, 
        message: 'İhbar başarıyla kaydedildi.', 
        ihbar: yeniIhbar 
    });
});

app.put('/api/ihbarlar/:id', (req, res) => {
    const { id } = req.params;
    const { durum } = req.body;

    const ihbar = ihbarlar.find(i => i.id == id);
    
    if (!ihbar) {
        return res.status(404).json({ success: false, message: 'İhbar bulunamadı.' });
    }

    ihbar.durum = durum;
    
    res.status(200).json({ 
        success: true, 
        message: 'İhbar durumu başarıyla güncellendi.', 
        ihbar 
    });
});

app.delete('/api/ihbarlar/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = ihbarlar.length;
    ihbarlar = ihbarlar.filter(i => i.id != id);

    if (ihbarlar.length < initialLength) {
        res.status(200).json({ success: true, message: 'İhbar başarıyla silindi.' });
    } else {
        res.status(404).json({ success: false, message: 'İhbar bulunamadı.' });
    }
});

const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server ${PORT} portunda çalışıyor`);
});