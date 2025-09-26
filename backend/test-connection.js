require('dotenv').config();
const mongoose = require('mongoose');

console.log('🧪 TESTANDO CONEXÃO MONGODB ATLAS\n');

async function testConnection() {
    try {
        if (!process.env.MONGODB_URI) {
            console.log('❌ MONGODB_URI não encontrada no .env');
            console.log('💡 Crie o arquivo .env com:');
            console.log('MONGODB_URI=sua_string_de_conexao');
            return;
        }

        // Mostrar URI (sem senha)
        const maskedURI = process.env.MONGODB_URI.replace(/:(.*)@/, ':****@');
        console.log('🔗 String de conexão:', maskedURI);

        console.log('\n📡 Tentando conectar...');
        
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000,
        });

        console.log('✅ CONEXÃO BEM-SUCEDIDA!');
        console.log(`🏠 Host: ${mongoose.connection.host}`);
        console.log(`💾 Database: ${mongoose.connection.name}`);
        
        await mongoose.disconnect();
        console.log('\n🎉 Tudo funcionando!');
        
    } catch (error) {
        console.error('\n❌ ERRO NA CONEXÃO:');
        console.error(error.message);
        
        if (error.message.includes('bad auth')) {
            console.log('\n🔐 PROBLEMA DE AUTENTICAÇÃO');
            console.log('1. Verifique usuário/senha no MongoDB Atlas');
            console.log('2. Use esta string de exemplo:');
            console.log('MONGODB_URI=mongodb+srv://usuario:senha@cluster0.abc123.mongodb.net/silomonitor?retryWrites=true&w=majority');
        }
    }
}

testConnection();