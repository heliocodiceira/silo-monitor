const API_URL = 'http://localhost:3000/api';

class API {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    async request(endpoint, options = {}) {
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            console.log(`🔄 API Request: ${endpoint}`);
            const response = await fetch(`${API_URL}${endpoint}`, config);
            
            console.log(`📡 Response Status: ${response.status}`);
            
            if (response.status === 401) {
                this.logout();
                return { ok: false, data: { error: 'Não autorizado' } };
            }

            const data = await response.json();
            return { 
                ok: response.ok, 
                status: response.status,
                data 
            };
            
        } catch (error) {
            console.error('❌ API Error:', error);
            return { 
                ok: false, 
                data: { error: 'Erro de conexão com o servidor' } 
            };
        }
    }

    // Auth
    async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: credentials
        });
    }

    // Users
    async getUsers() {
        return this.request('/users');
    }

    async createUser(userData) {
        return this.request('/users', {
            method: 'POST',
            body: userData
        });
    }

    async updateUser(id, userData) {
        return this.request(`/users/${id}`, {
            method: 'PUT',
            body: userData
        });
    }

    async deleteUser(id) {
        return this.request(`/users/${id}`, {
            method: 'DELETE'
        });
    }

    // Silos
    async getSilos() {
        return this.request('/silos');
    }

    async createSilo(siloData) {
        return this.request('/silos', {
            method: 'POST',
            body: siloData
        });
    }

    async updateSilo(id, siloData) {
        return this.request(`/silos/${id}`, {
            method: 'PUT',
            body: siloData
        });
    }

    async deleteSilo(id) {
        return this.request(`/silos/${id}`, {
            method: 'DELETE'
        });
    }

    // Sensor Data
    async getSensorData(siloId, hours = 24) {
        return this.request(`/sensors/data/${siloId}?hours=${hours}`);
    }

    async simulateSensorData(siloId) {
        return this.request(`/sensors/simulate/${siloId}`, {
            method: 'POST'
        });
    }

    // Backup (placeholder)
    async performBackup() {
        return this.request('/backup', {
            method: 'POST'
        });
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    }
}

const api = new API();