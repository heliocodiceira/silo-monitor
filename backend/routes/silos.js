const express = require('express');
const Silo = require('../models/Silo');
const SensorReading = require('../models/SensorReading');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all silos
router.get('/', async (req, res) => {
    try {
        const silos = await Silo.find().sort({ createdAt: -1 });
        res.json(silos);
    } catch (error) {
        console.error('Get silos error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Get silo by ID
router.get('/:id', async (req, res) => {
    try {
        const silo = await Silo.findById(req.params.id);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }
        res.json(silo);
    } catch (error) {
        console.error('Get silo error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Create silo (admin only)
router.post('/', adminMiddleware, async (req, res) => {
    try {
        const { name, capacity, sensorId, location, description } = req.body;

        if (!name || !capacity) {
            return res.status(400).json({ error: 'Nome e capacidade são obrigatórios' });
        }

        const silo = new Silo({
            name,
            capacity,
            sensorId,
            location,
            description
        });

        await silo.save();
        res.status(201).json(silo);

    } catch (error) {
        console.error('Create silo error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Update silo (admin only)
router.put('/:id', adminMiddleware, async (req, res) => {
    try {
        const { name, capacity, sensorId, location, description, active } = req.body;

        const silo = await Silo.findById(req.params.id);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }

        silo.name = name || silo.name;
        silo.capacity = capacity || silo.capacity;
        silo.sensorId = sensorId || silo.sensorId;
        silo.location = location || silo.location;
        silo.description = description || silo.description;
        silo.active = active !== undefined ? active : silo.active;

        await silo.save();
        res.json(silo);

    } catch (error) {
        console.error('Update silo error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Delete silo (admin only)
router.delete('/:id', adminMiddleware, async (req, res) => {
    try {
        const silo = await Silo.findByIdAndDelete(req.params.id);
        if (!silo) {
            return res.status(404).json({ error: 'Silo não encontrado' });
        }

        await SensorReading.deleteMany({ silo: req.params.id });
        res.json({ message: 'Silo excluído com sucesso' });

    } catch (error) {
        console.error('Delete silo error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

module.exports = router;