require('dotenv').config();
const mongoose = require('mongoose');
const Silo = require('../models/Silo');
const SensorReading = require('../models/SensorReading');
const connectDB = require('../config/database');

async function generateTestData() {
    try {
        await connectDB();
        console.log('📊 Gerando dados de teste...');

        // Criar silo de teste se não existir
        let silo = await Silo.findOne({ name: 'Silo Principal' });
        if (!silo) {
            silo = new Silo({
                name: 'Silo Principal',
                capacity: 1000,
                sensorId: 'SENSOR_001',
                location: 'Área A',
                description: 'Silo principal de armazenamento'
            });
            await silo.save();
            console.log('✅ Silo criado:', silo.name);
        }

        // Gerar leituras dos últimos 7 dias
        const now = new Date();
        const readings = [];

        for (let i = 168; i >= 0; i--) { // 7 dias * 24 horas = 168 leituras
            const timestamp = new Date(now);
            timestamp.setHours(now.getHours() - i);

            // Variação realista de temperatura e umidade
            const baseTemp = 22 + Math.sin(i / 24) * 5; // Variação diária
            const baseHumidity = 60 + Math.cos(i / 12) * 10; // Variação a cada 12 horas

            const temperature = parseFloat((baseTemp + (Math.random() - 0.5) * 2).toFixed(1));
            const humidity = parseFloat((baseHumidity + (Math.random() - 0.5) * 5).toFixed(1));

            readings.push({
                silo: silo._id,
                temperature,
                humidity,
                createdAt: timestamp
            });
        }

        // Limpar leituras antigas e inserir novas
        await SensorReading.deleteMany({ silo: silo._id });
        await SensorReading.insertMany(readings);

        console.log('✅ Dados de teste gerados com sucesso!');
        console.log(`📈 ${readings.length} leituras criadas`);
        console.log('📅 Período: últimos 7 dias');

        process.exit(0);

    } catch (error) {
        console.error('❌ Erro ao gerar dados de teste:', error);
        process.exit(1);
    }
}

generateTestData();