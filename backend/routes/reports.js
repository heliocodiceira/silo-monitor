const express = require('express');
const SensorReading = require('../models/SensorReading');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);

// Get reports data
router.get('/', async (req, res) => {
    try {
        const { period = 'daily', siloId } = req.query;
        
        // Calcular data de início baseado no período
        const startDate = new Date();
        switch (period) {
            case 'daily':
                startDate.setDate(startDate.getDate() - 1);
                break;
            case 'weekly':
                startDate.setDate(startDate.getDate() - 7);
                break;
            case 'monthly':
                startDate.setMonth(startDate.getMonth() - 1);
                break;
            default:
                startDate.setDate(startDate.getDate() - 1);
        }

        // Buscar dados do período
        const readings = await SensorReading.find({
            createdAt: { $gte: startDate },
            ...(siloId && { silo: siloId })
        }).sort({ createdAt: 1 });

        // Calcular estatísticas
        const stats = this.calculateStats(readings);
        
        res.json({
            period,
            startDate,
            endDate: new Date(),
            statistics: stats,
            data: readings
        });

    } catch (error) {
        console.error('Reports error:', error);
        res.status(500).json({ error: 'Erro ao gerar relatório' });
    }
});

// Método para calcular estatísticas
function calculateStats(readings) {
    if (!readings || readings.length === 0) {
        return {
            count: 0,
            temperature: { avg: 0, min: 0, max: 0 },
            humidity: { avg: 0, min: 0, max: 0 }
        };
    }

    const temperatures = readings.map(r => r.temperature);
    const humidities = readings.map(r => r.humidity);

    return {
        count: readings.length,
        temperature: {
            avg: temperatures.reduce((a, b) => a + b, 0) / temperatures.length,
            min: Math.min(...temperatures),
            max: Math.max(...temperatures)
        },
        humidity: {
            avg: humidities.reduce((a, b) => a + b, 0) / humidities.length,
            min: Math.min(...humidities),
            max: Math.max(...humidities)
        }
    };
}

module.exports = router;