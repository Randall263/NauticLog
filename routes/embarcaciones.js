const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Embarcacion = require('../models/Embarcacion');

// Evitar que las peticiones se queden colgadas si MongoDB Atlas no está conectado
router.use((req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            mensaje: 'No hay conexión activa con MongoDB Atlas',
            error: 'Verifica tu cadena MONGODB_URI y la lista de IPs permitidas en Atlas.'
        });
    }
    next();
});

// CREATE: Registrar nueva embarcación
router.post('/', async (req, res) => {
    try {
        const nueva = new Embarcacion(req.body);
        const guardada = await nueva.save();
        res.status(201).json(guardada);
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al registrar embarcación', error: error.message });
    }
});

// READ: Obtener todas las embarcaciones (con filtro opcional por estado)
router.get('/', async (req, res) => {
    try {
        const filtro = req.query.estado ? { estadoOperativo: req.query.estado } : {};
        const lista = await Embarcacion.find(filtro).sort({ createdAt: -1 });
        res.json(lista);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al consultar datos', error: error.message });
    }
});

// UPDATE: Cambiar estado operativo de la embarcación
router.patch('/:id/estado', async (req, res) => {
    try {
        const actualizada = await Embarcacion.findByIdAndUpdate(
            req.params.id,
            { estadoOperativo: req.body.estadoOperativo },
            { new: true, runValidators: true }
        );
        if (!actualizada) return res.status(404).json({ mensaje: 'Embarcación no encontrada' });
        res.json(actualizada);
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al actualizar estado', error: error.message });
    }
});

// UPDATE (Subdocumento): Agregar registro a la bitácora embebida
router.post('/:id/mantenimiento', async (req, res) => {
    try {
        const embarcacion = await Embarcacion.findById(req.params.id);
        if (!embarcacion) return res.status(404).json({ mensaje: 'Embarcación no encontrada' });

        embarcacion.bitacoraMantenimiento.push(req.body);
        await embarcacion.save();
        res.status(201).json(embarcacion);
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al agregar mantenimiento', error: error.message });
    }
});

// DELETE: Eliminar embarcación
router.delete('/:id', async (req, res) => {
    try {
        const eliminada = await Embarcacion.findByIdAndDelete(req.params.id);
        if (!eliminada) return res.status(404).json({ mensaje: 'Embarcación no encontrada' });
        res.json({ mensaje: 'Embarcación eliminada correctamente' });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al eliminar', error: error.message });
    }
});

module.exports = router;