require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

async function initAdmin() {
    try {
        // Conectar ao MongoDB
        await connectDB();
        
        console.log('Verificando usuário administrador...');
        
        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: 'admin@silos.com' });
        
        if (existingAdmin) {
            console.log('✅ Usuário administrador já existe.');
            process.exit(0);
        }

        // Create admin user
        const admin = new User({
            name: 'Administrador',
            email: 'admin@silos.com',
            password: 'Admin123!',
            role: 'admin'
        });

        await admin.save();
        
        console.log('✅ Usuário administrador criado com sucesso!');
        console.log('📧 Email: admin@silos.com');
        console.log('🔐 Senha: Admin123!');
        console.log('⚠️  IMPORTANTE: Alterar a senha no primeiro acesso!');
        
        process.exit(0);

    } catch (error) {
        console.error('❌ Erro ao criar usuário administrador:', error);
        process.exit(1);
    }
}

// Run the initialization
initAdmin();