require('dotenv').config();
const dns = require('dns');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// En Windows con Node.js reciente, dns.getServers() puede devolver solo 127.0.0.1,
// lo que causa "querySrv ECONNREFUSED" al resolver URIs mongodb+srv:// de Atlas.
const currentDns = dns.getServers();
if (!currentDns.length || currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const embarcacionesRoutes = require('./routes/embarcaciones');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a MongoDB Atlas
let dbError = null;
if (!process.env.MONGODB_URI) {
    dbError = 'Falta definir MONGODB_URI en el archivo .env';
    console.error('❌', dbError);
} else {
    mongoose
        .connect(process.env.MONGODB_URI, {
            dbName: 'nauticlog_db',
            serverSelectionTimeoutMS: 10000
        })
        .then(() => {
            dbError = null;
            console.log(`✅ Conectado exitosamente a MongoDB Atlas (${mongoose.connection.name})`);
        })
        .catch((err) => {
            dbError = err.message;
            console.error('❌ Error al conectar a MongoDB Atlas:', err.message);
        });
}

// Estado de la conexión
app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        connected,
        database: mongoose.connection.name || 'nauticlog_db',
        error: connected ? null : dbError || 'Conectando a MongoDB Atlas...'
    });
});

// Rutas de la API
app.use('/api/embarcaciones', embarcacionesRoutes);

// Ruta principal explícita
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});