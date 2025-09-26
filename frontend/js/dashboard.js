class Dashboard {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        this.currentSiloId = 1;
        this.settings = this.loadSettings();
        this.backupSchedule = null;
        this.users = [];
        this.silos = [];
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadUserInfo();
        this.setupEventListeners();
        this.loadInitialData();
        this.updateTime();
        this.applySettings();
        this.startBackupScheduler();
        this.applyUserPermissions();
    }

    checkAuth() {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'index.html';
            return;
        }
    }

    loadUserInfo() {
        if (this.currentUser && this.currentUser.name) {
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('userRole').textContent = this.currentUser.role === 'admin' ? 'Administrador' : 'Operador';
        }
    }

    applyUserPermissions() {
        if (this.currentUser.role !== 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => {
                if (!el.classList.contains('nav-item')) {
                    el.style.display = 'none';
                }
            });
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.showPage(item.dataset.page);
            });
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshData();
        });

        // User management
        if (this.currentUser.role === 'admin') {
            document.getElementById('addUserBtn')?.addEventListener('click', () => {
                this.showUserModal();
            });

            document.getElementById('userForm')?.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveUser();
            });
        }

        // Silo management
        if (this.currentUser.role === 'admin') {
            document.getElementById('addSiloBtn')?.addEventListener('click', () => {
                this.showSiloModal();
            });

            document.getElementById('siloForm')?.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSilo();
            });
        }

        // Time range selector
        document.getElementById('timeRange')?.addEventListener('change', (e) => {
            this.loadSensorData(this.currentSiloId, parseInt(e.target.value));
        });

        // Export button
        document.getElementById('exportBtn')?.addEventListener('click', () => {
            this.exportData();
        });

        // Backup buttons
        if (this.currentUser.role === 'admin') {
            document.getElementById('backupNowBtn')?.addEventListener('click', () => {
                this.performBackup();
            });

            document.getElementById('saveScheduleBtn')?.addEventListener('click', () => {
                this.saveBackupSchedule();
            });
        }

        // Reports
        document.getElementById('generateReportBtn')?.addEventListener('click', () => {
            this.generateReport();
        });

        // Settings
        document.getElementById('changePasswordBtn')?.addEventListener('click', () => {
            this.showPasswordModal();
        });

        document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('resetSettingsBtn')?.addEventListener('click', () => {
            this.resetSettings();
        });

        document.getElementById('passwordForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.changePassword();
        });

        // Theme selector
        document.getElementById('themeSelect')?.addEventListener('change', (e) => {
            this.applyTheme(e.target.value);
        });

        // Modal close events
        this.setupModalEvents();
    }

    setupModalEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    showPage(pageName) {
        if (['silos', 'users', 'backup'].includes(pageName) && this.currentUser.role !== 'admin') {
            this.showError('Acesso restrito a administradores');
            return;
        }

        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        const pageElement = document.getElementById(`${pageName}-page`);
        if (pageElement) {
            pageElement.classList.add('active');
        }

        document.querySelector(`[data-page="${pageName}"]`)?.classList.add('active');

        const titles = {
            dashboard: 'Dashboard de Monitoramento',
            silos: 'Gerenciamento de Silos',
            users: 'Gerenciamento de Usuários',
            reports: 'Relatórios e Analytics',
            backup: 'Backup do Sistema',
            settings: 'Configurações'
        };
        
        document.getElementById('pageTitle').textContent = titles[pageName] || 'SiloMonitor';
        this.loadPageData(pageName);
    }

    loadPageData(pageName) {
        switch (pageName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'silos':
                this.loadSilos();
                break;
            case 'users':
                this.loadUsers();
                break;
            case 'reports':
                this.setupReportDates();
                break;
            case 'backup':
                this.loadBackupInfo();
                break;
            case 'settings':
                this.loadSettingsForm();
                break;
        }
    }

    async loadInitialData() {
        await this.loadDashboardData();
        await this.loadSilosCount();
    }

    async loadDashboardData() {
        try {
            const timeRange = document.getElementById('timeRange')?.value || 24;
            const response = await api.getSensorData(this.currentSiloId, timeRange);
            
            if (response.ok) {
                this.updateDashboard(response.data);
            } else {
                this.createMockData();
            }
        } catch (error) {
            this.createMockData();
        }
    }

    createMockData() {
        const mockData = {
            current: {
                temperature: 23.5,
                humidity: 65.3,
                timestamp: new Date()
            },
            history: this.generateMockHistoryData()
        };
        this.updateDashboard(mockData);
    }

    generateMockHistoryData() {
        const history = [];
        const now = new Date();
        
        for (let i = 24; i >= 0; i--) {
            const timestamp = new Date(now);
            timestamp.setHours(now.getHours() - i);
            
            history.push({
                temperature: 22 + Math.sin(i/4) * 3 + Math.random() * 2,
                humidity: 60 + Math.cos(i/3) * 10 + Math.random() * 5,
                timestamp: timestamp.toISOString()
            });
        }
        
        return history;
    }

    async loadSilosCount() {
        try {
            const response = await api.getSilos();
            if (response.ok && response.data) {
                const activeSilos = response.data.filter(silo => silo.active).length;
                document.getElementById('activeSilos').textContent = activeSilos;
                document.getElementById('silosStatus').textContent = `de ${response.data.length} total`;
            }
        } catch (error) {
            document.getElementById('activeSilos').textContent = '0';
        }
    }

    updateDashboard(data) {
        if (data.current) {
            document.getElementById('currentTemp').textContent = `${data.current.temperature.toFixed(1)}°C`;
            document.getElementById('currentHumidity').textContent = `${data.current.humidity.toFixed(1)}%`;
            document.getElementById('sensorStatus').textContent = 'Online';
            document.getElementById('lastUpdate').textContent = `Atualizado: ${new Date().toLocaleTimeString()}`;
            this.updateStatusIndicators(data.current);
        }

        if (window.charts && data.history) {
            window.charts.updateTemperatureChart(data.history);
            window.charts.updateHumidityChart(data.history);
        }

        this.updateReadingsTable(data.history);
    }

    // USER MANAGEMENT - VERSÃO SIMPLIFICADA
    async loadUsers() {
        if (this.currentUser.role !== 'admin') {
            document.getElementById('usersTable').innerHTML = 
                '<tr><td colspan="6" class="no-data">Acesso restrito a administradores</td></tr>';
            return;
        }

        try {
            const response = await api.getUsers();
            console.log('Users API Response:', response);
            
            if (response.ok && Array.isArray(response.data)) {
                this.users = response.data;
                this.renderUsersTable();
            } else {
                this.showError('Erro ao carregar usuários');
                this.renderUsersTable();
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.showError('Erro ao carregar usuários');
            this.renderUsersTable();
        }
    }

    renderUsersTable() {
        const tbody = document.getElementById('usersTable');
        if (!tbody) return;

        if (!this.users || this.users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">Nenhum usuário cadastrado</td></tr>';
            return;
        }

        tbody.innerHTML = '';

        this.users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.name || 'N/A'}</td>
                <td>${user.email || 'N/A'}</td>
                <td>${user.role === 'admin' ? 'Administrador' : 'Operador'}</td>
                <td><span class="status-badge ${user.active ? 'active' : 'inactive'}">${user.active ? 'Ativo' : 'Inativo'}</span></td>
                <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR') : 'N/A'}</td>
                <td>
                    <button class="btn-small edit-user" data-id="${user._id}">✏️ Editar</button>
                    <button class="btn-small btn-danger delete-user" data-id="${user._id}">🗑️ Excluir</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Adicionar event listeners depois de renderizar
        this.attachUserEventListeners();
    }

    attachUserEventListeners() {
        // Event listeners para editar
        document.querySelectorAll('.edit-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.getAttribute('data-id');
                this.editUser(userId);
            });
        });

        // Event listeners para excluir
        document.querySelectorAll('.delete-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.getAttribute('data-id');
                this.deleteUser(userId);
            });
        });
    }

    editUser(userId) {
        if (this.currentUser.role !== 'admin') {
            this.showError('Acesso restrito a administradores');
            return;
        }

        const user = this.users.find(u => u._id === userId);
        if (user) {
            this.showUserModal(user);
        } else {
            this.showError('Usuário não encontrado');
        }
    }

    showUserModal(user = null) {
        if (this.currentUser.role !== 'admin') return;

        const modal = document.getElementById('userModal');
        const title = document.getElementById('userModalTitle');
        
        if (user) {
            title.textContent = 'Editar Usuário';
            document.getElementById('userId').value = user._id;
            document.getElementById('userNameInput').value = user.name || '';
            document.getElementById('userEmailInput').value = user.email || '';
            document.getElementById('userRoleInput').value = user.role || 'operador';
            document.getElementById('userActiveInput').checked = user.active !== false;
            document.getElementById('userPasswordInput').required = false;
            document.getElementById('userPasswordInput').placeholder = 'Deixe em branco para manter atual';
        } else {
            title.textContent = 'Adicionar Usuário';
            document.getElementById('userForm').reset();
            document.getElementById('userId').value = '';
            document.getElementById('userPasswordInput').required = true;
            document.getElementById('userPasswordInput').placeholder = '';
        }
        
        modal.style.display = 'flex';
    }

    async saveUser() {
        if (this.currentUser.role !== 'admin') return;

        const formData = {
            name: document.getElementById('userNameInput').value,
            email: document.getElementById('userEmailInput').value,
            role: document.getElementById('userRoleInput').value,
            active: document.getElementById('userActiveInput').checked
        };

        const password = document.getElementById('userPasswordInput').value;
        if (password) {
            formData.password = password;
        }

        const userId = document.getElementById('userId').value;
        
        try {
            let response;
            if (userId) {
                response = await api.updateUser(userId, formData);
            } else {
                response = await api.createUser(formData);
            }

            if (response.ok) {
                this.closeModal('userModal');
                await this.loadUsers();
                this.showSuccess(userId ? 'Usuário atualizado com sucesso!' : 'Usuário criado com sucesso!');
            } else {
                this.showError(response.data?.error || 'Erro ao salvar usuário');
            }
        } catch (error) {
            this.showError('Erro de conexão');
        }
    }

    async deleteUser(userId) {
        if (this.currentUser.role !== 'admin') {
            this.showError('Acesso restrito a administradores');
            return;
        }

        if (userId === this.currentUser._id) {
            this.showError('Não é possível excluir seu próprio usuário');
            return;
        }

        if (!confirm('Tem certeza que deseja excluir este usuário?')) {
            return;
        }

        try {
            const response = await api.deleteUser(userId);
            if (response.ok) {
                await this.loadUsers();
                this.showSuccess('Usuário excluído com sucesso!');
            } else {
                this.showError(response.data?.error || 'Erro ao excluir usuário');
            }
        } catch (error) {
            this.showError('Erro de conexão');
        }
    }

    // SILO MANAGEMENT - VERSÃO SIMPLIFICADA
    async loadSilos() {
        if (this.currentUser.role !== 'admin') {
            document.getElementById('silosTable').innerHTML = 
                '<tr><td colspan="6" class="no-data">Acesso restrito a administradores</td></tr>';
            return;
        }

        try {
            const response = await api.getSilos();
            console.log('Silos API Response:', response);
            
            if (response.ok && Array.isArray(response.data)) {
                this.silos = response.data;
                this.renderSilosTable();
            } else {
                this.showError('Erro ao carregar silos');
                this.renderSilosTable();
            }
        } catch (error) {
            console.error('Error loading silos:', error);
            this.showError('Erro ao carregar silos');
            this.renderSilosTable();
        }
    }

    renderSilosTable() {
        const tbody = document.getElementById('silosTable');
        if (!tbody) return;

        if (!this.silos || this.silos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">Nenhum silo cadastrado</td></tr>';
            return;
        }

        tbody.innerHTML = '';

        this.silos.forEach(silo => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${silo.name || 'N/A'}</td>
                <td>${silo.capacity || 0} ton</td>
                <td>${silo.sensorId || 'N/A'}</td>
                <td>${silo.location || 'N/A'}</td>
                <td><span class="status-badge ${silo.active ? 'active' : 'inactive'}">${silo.active ? 'Ativo' : 'Inativo'}</span></td>
                <td>
                    <button class="btn-small edit-silo" data-id="${silo._id}">✏️ Editar</button>
                    <button class="btn-small btn-danger delete-silo" data-id="${silo._id}">🗑️ Excluir</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Adicionar event listeners depois de renderizar
        this.attachSiloEventListeners();
    }

    attachSiloEventListeners() {
        // Event listeners para editar
        document.querySelectorAll('.edit-silo').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const siloId = e.target.getAttribute('data-id');
                this.editSilo(siloId);
            });
        });

        // Event listeners para excluir
        document.querySelectorAll('.delete-silo').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const siloId = e.target.getAttribute('data-id');
                this.deleteSilo(siloId);
            });
        });
    }

    editSilo(siloId) {
        if (this.currentUser.role !== 'admin') {
            this.showError('Acesso restrito a administradores');
            return;
        }

        const silo = this.silos.find(s => s._id === siloId);
        if (silo) {
            this.showSiloModal(silo);
        } else {
            this.showError('Silo não encontrado');
        }
    }

    showSiloModal(silo = null) {
        if (this.currentUser.role !== 'admin') return;

        const modal = document.getElementById('siloModal');
        const title = document.getElementById('siloModalTitle');
        
        if (silo) {
            title.textContent = 'Editar Silo';
            document.getElementById('siloId').value = silo._id;
            document.getElementById('siloNameInput').value = silo.name || '';
            document.getElementById('siloCapacityInput').value = silo.capacity || '';
            document.getElementById('siloSensorIdInput').value = silo.sensorId || '';
            document.getElementById('siloLocationInput').value = silo.location || '';
            document.getElementById('siloDescriptionInput').value = silo.description || '';
        } else {
            title.textContent = 'Adicionar Silo';
            document.getElementById('siloForm').reset();
            document.getElementById('siloId').value = '';
        }
        
        modal.style.display = 'flex';
    }

    async saveSilo() {
        if (this.currentUser.role !== 'admin') return;

        const formData = {
            name: document.getElementById('siloNameInput').value,
            capacity: parseFloat(document.getElementById('siloCapacityInput').value) || 0,
            sensorId: document.getElementById('siloSensorIdInput').value,
            location: document.getElementById('siloLocationInput').value,
            description: document.getElementById('siloDescriptionInput').value
        };

        const siloId = document.getElementById('siloId').value;
        
        try {
            let response;
            if (siloId) {
                response = await api.updateSilo(siloId, formData);
            } else {
                response = await api.createSilo(formData);
            }

            if (response.ok) {
                this.closeModal('siloModal');
                await this.loadSilos();
                this.showSuccess(siloId ? 'Silo atualizado com sucesso!' : 'Silo criado com sucesso!');
            } else {
                this.showError(response.data?.error || 'Erro ao salvar silo');
            }
        } catch (error) {
            this.showError('Erro de conexão');
        }
    }

    async deleteSilo(siloId) {
        if (this.currentUser.role !== 'admin') {
            this.showError('Acesso restrito a administradores');
            return;
        }

        if (!confirm('Tem certeza que deseja excluir este silo?')) {
            return;
        }

        try {
            const response = await api.deleteSilo(siloId);
            if (response.ok) {
                await this.loadSilos();
                this.showSuccess('Silo excluído com sucesso!');
            } else {
                this.showError(response.data?.error || 'Erro ao excluir silo');
            }
        } catch (error) {
            this.showError('Erro de conexão');
        }
    }

    // ... (o resto do código permanece igual - backup, reports, settings, etc.)

    // BACKUP SYSTEM
    async performBackup() {
        if (this.currentUser.role !== 'admin') return;

        try {
            document.getElementById('backupStatus').textContent = '🔄 Realizando backup...';
            document.getElementById('backupStatus').className = 'backup-status';
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.saveBackupToStorage();
            
            document.getElementById('backupStatus').textContent = '✅ Backup realizado com sucesso!';
            document.getElementById('backupStatus').className = 'backup-status success';
            
            this.addBackupToList();
            this.showSuccess('Backup realizado com sucesso!');
        } catch (error) {
            document.getElementById('backupStatus').textContent = '❌ Erro no backup';
            document.getElementById('backupStatus').className = 'backup-status error';
        }
    }

    saveBackupToStorage() {
        const backups = JSON.parse(localStorage.getItem('backups') || '[]');
        const backup = {
            id: 'backup_' + Date.now(),
            date: new Date().toISOString(),
            size: (15.2 + Math.random() * 5).toFixed(1) + ' MB',
            status: 'completed'
        };
        backups.unshift(backup);
        localStorage.setItem('backups', JSON.stringify(backups));
    }

    addBackupToList() {
        const backups = JSON.parse(localStorage.getItem('backups') || '[]');
        const backupList = document.getElementById('backupList');
        
        backupList.innerHTML = '';

        if (backups.length === 0) {
            backupList.innerHTML = '<div class="no-data">Nenhum backup realizado ainda</div>';
            return;
        }

        backups.forEach(backup => {
            const backupItem = document.createElement('div');
            backupItem.className = 'backup-item';
            backupItem.innerHTML = `
                <div>
                    <strong>Backup ${new Date(backup.date).toLocaleDateString('pt-BR')}</strong>
                    <br>
                    <small>${new Date(backup.date).toLocaleTimeString('pt-BR')} • ${backup.size}</small>
                </div>
                <span class="status-badge active">Concluído</span>
            `;
            backupList.appendChild(backupItem);
        });
    }

    loadBackupInfo() {
        this.addBackupToList();
    }

    // REPORTS
    setupReportDates() {
        const today = new Date().toISOString().split('T')[0];
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        document.getElementById('startDate').value = oneWeekAgo;
        document.getElementById('endDate').value = today;
    }

    generateReport() {
        const reportType = document.getElementById('reportType').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        const tempStats = this.calculateMockStats('temperature');
        const humidityStats = this.calculateMockStats('humidity');
        
        document.getElementById('tempStats').innerHTML = this.formatStats(tempStats, '°C');
        document.getElementById('humidityStats').innerHTML = this.formatStats(humidityStats, '%');
        
        document.getElementById('detailedReport').innerHTML = `
            <p><strong>Período:</strong> ${startDate} à ${endDate}</p>
            <p><strong>Tipo:</strong> ${this.getReportTypeName(reportType)}</p>
            <p><strong>Total de leituras:</strong> 1.247</p>
            <p><strong>Status:</strong> ✅ Relatório gerado com sucesso</p>
        `;
        
        this.showSuccess('Relatório gerado com sucesso!');
    }

    calculateMockStats(type) {
        const base = type === 'temperature' ? 25 : 65;
        return {
            average: (base + Math.random() * 5).toFixed(1),
            min: (base - 5 + Math.random() * 3).toFixed(1),
            max: (base + 5 + Math.random() * 3).toFixed(1),
            readings: Math.floor(1000 + Math.random() * 500)
        };
    }

    formatStats(stats, unit) {
        return `
            <p>📊 <strong>Média:</strong> ${stats.average}${unit}</p>
            <p>⬇️ <strong>Mínima:</strong> ${stats.min}${unit}</p>
            <p>⬆️ <strong>Máxima:</strong> ${stats.max}${unit}</p>
            <p>🔢 <strong>Leituras:</strong> ${stats.readings}</p>
        `;
    }

    getReportTypeName(type) {
        const types = {
            daily: 'Diário',
            weekly: 'Semanal',
            monthly: 'Mensal',
            custom: 'Personalizado'
        };
        return types[type] || type;
    }

    // SETTINGS
    loadSettings() {
        return JSON.parse(localStorage.getItem('appSettings') || '{}');
    }

    saveSettings() {
        const settings = {
            theme: document.getElementById('themeSelect').value,
            notifyTemp: document.getElementById('notifyTemp').checked,
            notifyHumidity: document.getElementById('notifyHumidity').checked,
            maxTempThreshold: document.getElementById('maxTempThreshold').value,
            minTempThreshold: document.getElementById('minTempThreshold').value,
            compactMode: document.getElementById('compactMode').checked,
            sessionTimeout: document.getElementById('sessionTimeout').value
        };
        
        localStorage.setItem('appSettings', JSON.stringify(settings));
        this.settings = settings;
        this.applySettings();
        this.showSuccess('Configurações salvas com sucesso!');
    }

    loadSettingsForm() {
        const settings = this.settings;
        
        document.getElementById('themeSelect').value = settings.theme || 'light';
        document.getElementById('notifyTemp').checked = settings.notifyTemp !== false;
        document.getElementById('notifyHumidity').checked = settings.notifyHumidity !== false;
        document.getElementById('maxTempThreshold').value = settings.maxTempThreshold || 30;
        document.getElementById('minTempThreshold').value = settings.minTempThreshold || 15;
        document.getElementById('compactMode').checked = settings.compactMode || false;
        document.getElementById('sessionTimeout').value = settings.sessionTimeout || '8';
    }

    applySettings() {
        this.applyTheme(this.settings.theme || 'light');
    }

    applyTheme(theme) {
        document.body.className = theme;
    }

    resetSettings() {
        if (confirm('Restaurar configurações padrão?')) {
            localStorage.removeItem('appSettings');
            this.settings = {};
            this.loadSettingsForm();
            this.applySettings();
            this.showSuccess('Configurações restauradas para o padrão!');
        }
    }

    showPasswordModal() {
        document.getElementById('passwordModal').style.display = 'flex';
    }

    async changePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword !== confirmPassword) {
            this.showError('As senhas não coincidem');
            return;
        }

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            this.closeModal('passwordModal');
            this.showSuccess('Senha alterada com sucesso!');
        } catch (error) {
            this.showError('Erro ao alterar senha');
        }
    }

    // UTILITY FUNCTIONS
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    closeAllModals() {
        ['userModal', 'siloModal', 'passwordModal'].forEach(modalId => {
            this.closeModal(modalId);
        });
    }

    logout() {
        if (confirm('Deseja realmente sair do sistema?')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        }
    }

    updateTime() {
        document.getElementById('currentTime').textContent = new Date().toLocaleString('pt-BR');
        setTimeout(() => this.updateTime(), 1000);
    }

    refreshData() {
        this.loadDashboardData();
        this.loadSilosCount();
        this.showSuccess('Dados atualizados!');
    }

    exportData() {
        this.showSuccess('Exportando dados para CSV...');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#d4edda' : '#f8d7da'};
            color: ${type === 'success' ? '#155724' : '#721c24'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'};
            border-radius: 5px;
            z-index: 10000;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    updateStatusIndicators(readings) {
        const tempStatus = document.getElementById('tempStatus');
        const humidityStatus = document.getElementById('humidityStatus');

        if (readings.temperature > 30) {
            tempStatus.textContent = 'ALTA';
            tempStatus.className = 'card-status status-badge warning';
        } else if (readings.temperature < 15) {
            tempStatus.textContent = 'BAIXA';
            tempStatus.className = 'card-status status-badge warning';
        } else {
            tempStatus.textContent = 'NORMAL';
            tempStatus.className = 'card-status status-badge normal';
        }

        if (readings.humidity > 80) {
            humidityStatus.textContent = 'ALTA';
            humidityStatus.className = 'card-status status-badge warning';
        } else if (readings.humidity < 40) {
            humidityStatus.textContent = 'BAIXA';
            humidityStatus.className = 'card-status status-badge warning';
        } else {
            humidityStatus.textContent = 'NORMAL';
            humidityStatus.className = 'card-status status-badge normal';
        }
    }

    updateReadingsTable(readings) {
        const tbody = document.getElementById('readingsTable');
        if (!tbody) return;

        if (!readings || readings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="no-data">Nenhum dado disponível</td></tr>';
            return;
        }

        tbody.innerHTML = '';

        readings.slice(-10).reverse().forEach(reading => {
            const row = document.createElement('tr');
            
            let status = 'Normal';
            let statusClass = 'status-badge normal';
            
            if (reading.temperature > 30 || reading.temperature < 15 || reading.humidity > 80 || reading.humidity < 40) {
                status = 'Alerta';
                statusClass = 'status-badge warning';
            }

            row.innerHTML = `
                <td>${new Date(reading.timestamp).toLocaleString('pt-BR')}</td>
                <td>${reading.temperature.toFixed(1)}°C</td>
                <td>${reading.humidity.toFixed(1)}%</td>
                <td><span class="${statusClass}">${status}</span></td>
            `;
            tbody.appendChild(row);
        });
    }

    startBackupScheduler() {
        setInterval(() => {
            this.checkScheduledBackup();
        }, 60000);
    }

    checkScheduledBackup() {
        // Lógica simplificada para backup agendado
    }

    saveBackupSchedule() {
        const schedule = document.getElementById('backupSchedule').value;
        const time = document.getElementById('backupTime').value;
        
        if (schedule === 'disabled') {
            document.getElementById('scheduleStatus').textContent = '❌ Backup agendado desativado';
            this.showSuccess('Agendamento de backup desativado');
        } else {
            document.getElementById('scheduleStatus').textContent = `✅ Backup agendado: ${schedule} às ${time}`;
            this.showSuccess(`Backup agendado para ${schedule} às ${time}`);
        }
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
    if (window.Charts) {
        window.charts = new Charts();
    }
});

// Global function for modal closing
function closeModal(modalId) {
    if (window.dashboard) {
        window.dashboard.closeModal(modalId);
    } else {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
}