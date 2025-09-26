const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
    try {
        console.log('🔗 Conectando ao MongoDB Atlas...');
        
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            retryWrites: true,
            w: 'majority'
        });
        
        console.log('✅ Conectado ao MongoDB Atlas com sucesso!');
        console.log('☁️  Servidor: MongoDB Cloud');
        console.log('💾 Database: silomonitor');
        
    } catch (error) {
        console.error('❌ Erro ao conectar com MongoDB Atlas:', error.message);
        console.log('💡 Verifique:');
        console.log('1. String de conexão no arquivo .env');
        console.log('2. Usuário e senha do banco');
        console.log('3. IP está na whitelist (0.0.0.0/0)');
        console.log('4. Conexão com internet');
        process.exit(1);
    }
};

module.exports = connectDB;