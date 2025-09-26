const express = require('express');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all users (admin only)
router.get('/', adminMiddleware, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Create user (admin only)
router.post('/', adminMiddleware, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ error: 'Email já está em uso' });
        }

        const user = new User({
            name,
            email: email.toLowerCase(),
            password,
            role: role || 'operador'
        });

        await user.save();
        
        // Retornar usuário sem password
        const userResponse = user.toObject();
        delete userResponse.password;
        
        res.status(201).json(userResponse);

    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Update user (admin only)
router.put('/:id', adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, active } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return res.status(400).json({ error: 'Email já está em uso' });
            }
        }

        user.name = name || user.name;
        user.email = email ? email.toLowerCase() : user.email;
        user.role = role || user.role;
        user.active = active !== undefined ? active : user.active;

        await user.save();
        
        const userResponse = user.toObject();
        delete userResponse.password;
        
        res.json(userResponse);

    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Delete user (admin only)
router.delete('/:id', adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (id === req.user._id.toString()) {
            return res.status(400).json({ error: 'Não é possível excluir seu próprio usuário' });
        }

        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        res.json({ message: 'Usuário excluído com sucesso' });

    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

module.exports = router;