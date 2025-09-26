class Charts {
    constructor() {
        this.temperatureChart = null;
        this.humidityChart = null;
        this.initCharts();
    }

    initCharts() {
        this.initTemperatureChart();
        this.initHumidityChart();
    }

    initTemperatureChart() {
        const tempCtx = document.getElementById('temperatureChart');
        if (!tempCtx) return;

        this.temperatureChart = new Chart(tempCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Temperatura (°C)',
                    data: [],
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#e74c3c',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: this.getChartOptions('Temperatura (°C)')
        });
    }

    initHumidityChart() {
        const humidityCtx = document.getElementById('humidityChart');
        if (!humidityCtx) return;

        this.humidityChart = new Chart(humidityCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Umidade (%)',
                    data: [],
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3498db',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: this.getChartOptions('Umidade (%)')
        });
    }

    getChartOptions(yAxisTitle) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    padding: 10
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: yAxisTitle,
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        font: { size: 12 }
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Horário',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        font: { size: 12 },
                        maxTicksLimit: 10
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        };
    }

    updateTemperatureChart(data) {
        if (!this.temperatureChart || !data) return;

        const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        }));
        
        const values = data.map(d => d.temperature);

        this.temperatureChart.data.labels = labels;
        this.temperatureChart.data.datasets[0].data = values;
        this.temperatureChart.update('active');
    }

    updateHumidityChart(data) {
        if (!this.humidityChart || !data) return;

        const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        }));
        
        const values = data.map(d => d.humidity);

        this.humidityChart.data.labels = labels;
        this.humidityChart.data.datasets[0].data = values;
        this.humidityChart.update('active');
    }

    // Método para atualizar ambos os gráficos
    updateCharts(sensorData) {
        if (sensorData && sensorData.history) {
            this.updateTemperatureChart(sensorData.history);
            this.updateHumidityChart(sensorData.history);
        }
    }

    // Método para limpar gráficos
    clearCharts() {
        if (this.temperatureChart) {
            this.temperatureChart.data.labels = [];
            this.temperatureChart.data.datasets[0].data = [];
            this.temperatureChart.update();
        }

        if (this.humidityChart) {
            this.humidityChart.data.labels = [];
            this.humidityChart.data.datasets[0].data = [];
            this.humidityChart.update();
        }
    }
}