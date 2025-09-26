const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
    silo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Silo',
        required: true
    },
    temperature: {
        type: Number,
        required: true
    },
    humidity: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// Index para melhor performance nas consultas
sensorReadingSchema.index({ silo: 1, createdAt: -1 });

module.exports = mongoose.model('SensorReading', sensorReadingSchema);