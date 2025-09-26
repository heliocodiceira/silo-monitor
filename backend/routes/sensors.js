const express = require('express');
const Silo = require('../models/Silo');
const SensorReading = require('../models/SensorReading');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get sensor data for a silo
router.get('/data/:siloId', async (req, res) => {
    try {
        const { siloId } = req.params;
        const hours = parseInt(req.query.hours) || 24;

        const silo = await Silo.findById(siloId);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }

        const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);

        const history = await SensorReading.find({
            silo: siloId,
            createdAt: { $gte: startTime }
        }).sort({ createdAt: 1 });

        const current = await SensorReading.findOne({ silo: siloId })
            .sort({ createdAt: -1 });

        res.json({
            silo: {
                id: silo._id,
                name: silo.name,
                capacity: silo.capacity
            },
            current,
            history
        });

    } catch (error) {
        console.error('Get sensor data error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Add sensor reading
router.post('/data/:siloId', async (req, res) => {
    try {
        const { siloId } = req.params;
        const { temperature, humidity } = req.body;

        if (temperature === undefined || humidity === undefined) {
            return res.status(400).json({ error: 'Temperatura e umidade são obrigatórias' });
        }

        const silo = await Silo.findById(siloId);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }

        const reading = new SensorReading({
            silo: siloId,
            temperature,
            humidity
        });

        await reading.save();

        res.status(201).json({
            id: reading._id,
            message: 'Leitura registrada com sucesso'
        });

    } catch (error) {
        console.error('Add sensor reading error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Simulate sensor data (for testing)
router.post('/simulate/:siloId', authMiddleware, async (req, res) => {
    try {
        const { siloId } = req.params;
        
        const silo = await Silo.findById(siloId);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }

        // Generate realistic sensor data
        const baseTemp = 22 + Math.random() * 4;
        const baseHumidity = 60 + Math.random() * 10;
        
        const temperature = parseFloat((baseTemp + (Math.random() - 0.5) * 2).toFixed(1));
        const humidity = parseFloat((baseHumidity + (Math.random() - 0.5) * 5).toFixed(1));

        const reading = new SensorReading({
            silo: siloId,
            temperature,
            humidity
        });

        await reading.save();

        res.json({
            id: reading._id,
            temperature,
            humidity,
            message: 'Dados simulados registrados com sucesso'
        });

    } catch (error) {
        console.error('Simulate sensor data error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

module.exports = router;