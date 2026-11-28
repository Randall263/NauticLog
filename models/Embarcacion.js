const mongoose = require('mongoose');

const MantenimientoSchema = new mongoose.Schema({
    fecha: { type: String, required: true },
    tipoServicio: { type: String, enum: ['Preventivo', 'Correctivo', 'Inspección'], required: true },
    descripcion: { type: String, required: true },
    refacciones: [{ type: String }],
    costoMXN: { type: Number, default: 0 }
});

const EmbarcacionSchema = new mongoose.Schema(
    {
        matricula: { type: String, required: true, unique: true, uppercase: true, trim: true },
        nombre: { type: String, required: true, trim: true },
        tipo: { type: String, required: true },
        capitan: { type: String, required: true },
        estadoOperativo: {
            type: String,
            enum: ['Operativa', 'En Mantenimiento', 'Fuera de Servicio'],
            default: 'Operativa'
        },
        especificaciones: {
            esloraMetros: { type: Number, required: true },
            motor: { type: String, required: true },
            capacidadPasajeros: { type: Number, required: true }
        },
        bitacoraMantenimiento: [MantenimientoSchema]
    },
    { timestamps: true }
);

module.exports = mongoose.model('Embarcacion', EmbarcacionSchema);