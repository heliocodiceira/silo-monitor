const API_URL = 'http://localhost:3000/api';

// Função para testar a conexão com o servidor
async function testServerConnection() {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: 'test', password: 'test' })
        });
        return response.status !== 404;
    } catch (error) {
        console.error('Servidor offline:', error);
        return false;
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    // Verifica se o servidor está online
    const isServerOnline = await testServerConnection();
    
    if (!isServerOnline) {
        showMessage('Servidor backend não está respondendo. Verifique se o servidor está rodando na porta 3000.', 'error');
        return;
    }

    // Se chegou aqui, o servidor está online
    console.log('Servidor backend está online!');
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        showMessage('Por favor, preencha todos os campos', 'error');
        return;
    }

    showMessage('Conectando...', 'success');
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        console.log('Resposta do servidor:', response);
        
        if (!response.ok) {
            const errorData = await response.json();
            showMessage(errorData.error || 'Erro no login', 'error');
            return;
        }
        
        const data = await response.json();
        
        if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage('Login realizado com sucesso!', 'success');
            
            // Redireciona após 1 segundo
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showMessage('Resposta inválida do servidor', 'error');
        }
        
    } catch (error) {
        console.error('Erro completo:', error);
        showMessage('Erro de conexão com o servidor. Verifique se o backend está rodando.', 'error');
    }
});

function showMessage(message, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
    messageEl.style.display = 'block';
    
    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 5000);
}