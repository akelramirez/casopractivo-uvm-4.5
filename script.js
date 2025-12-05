function loadUsers() {
    try {
        const raw = localStorage.getItem('registeredUsers');
        if (!raw) return [{ username: 'usuario', password: 'password', age: 30 }];
        return JSON.parse(raw);
    } catch (err) {
        console.error('Error leyendo usuarios desde localStorage:', err);
        return [{ username: 'usuario', password: 'password', age: 30 }];
    }
}

function saveUsers(u) {
    try {
        localStorage.setItem('registeredUsers', JSON.stringify(u));
    } catch (err) {
        console.error('Error guardando usuarios en localStorage:', err);
    }
}

let users = loadUsers();

function addUser(user) {
    users.push(user);
    saveUsers(users);
}

function userExists(username) {
    return users.some(u => u.username === username);
}

function findUserByCredentials(username, password) {
    return users.find(u => u.username === username && u.password === password);
}

const loginContainer = document.getElementById('login-container');
const registerContainer = document.getElementById('register-container');
const welcomeContainer = document.getElementById('welcome-container');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginMessage = document.getElementById('login-message');
const registerMessage = document.getElementById('register-message');
const welcomeMessage = document.getElementById('welcome-message');
const apiResult = document.getElementById('api-result');
const getDataBtn = document.getElementById('get-data-btn');
const postDataBtn = document.getElementById('post-data-btn');
const logoutBtn = document.getElementById('logout-btn');
const registerToggleBtn = document.getElementById('register-toggle');
const loginToggleBtn = document.getElementById('login-toggle');


function showView(view) {
    if (loginContainer) loginContainer.classList.remove('active');
    if (registerContainer) registerContainer.classList.remove('active');
    if (welcomeContainer) welcomeContainer.classList.remove('active');

    if (view === 'login' && loginContainer) {
        loginContainer.classList.add('active');
    } else if (view === 'register' && registerContainer) {
        registerContainer.classList.add('active');
    } else if (view === 'welcome' && welcomeContainer) {
        welcomeContainer.classList.add('active');
    }

    if (loginMessage) loginMessage.textContent = '';
    if (registerMessage) registerMessage.textContent = '';
    if (apiResult) apiResult.textContent = '';
}


registerToggleBtn?.addEventListener('click', () => {
    if (registerContainer) {
        showView('register');
    } else {
        window.location.href = 'registro.html';
    }
});

loginToggleBtn?.addEventListener('click', () => {
    if (loginContainer) {
        showView('login');
    } else {
        window.location.href = 'index.html';
    }
});


if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const user = findUserByCredentials(username, password);

        if (user) {
            localStorage.setItem('currentUser', user.username);
            if (welcomeMessage) welcomeMessage.textContent = `👋 Bienvenido, ${user.username}`;
            if (welcomeContainer) {
                showView('welcome');
            } else {
                window.location.href = 'ingreso.html';
            }
        } else {
            if (loginMessage) loginMessage.textContent = '❌ Credenciales inválidas. Inténtalo de nuevo.';
        }
    });
}


if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newUsername = document.getElementById('reg-username').value;
        const newPassword = document.getElementById('reg-password').value;
        const newAge = document.getElementById('reg-age').value;

        if (userExists(newUsername)) {
            if (registerMessage) registerMessage.textContent = '❌ El usuario ya existe.';
            return;
        }

        const newUser = {
            username: newUsername.trim(),
            password: newPassword,
            age: parseInt(newAge) || 0
        };

        addUser(newUser);
        if (registerMessage) registerMessage.textContent = '✅ Usuario registrado con éxito. Redirigiendo a login...';
        registerForm.reset();
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    });
}


logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('currentUser');
    if (loginContainer) {
        showView('login');
    } else {
        window.location.href = 'index.html';
    }
});


getDataBtn?.addEventListener('click', async () => {
    if (apiResult) apiResult.textContent = 'Cargando datos (GET)...';
    const API_URL = 'https://jsonplaceholder.typicode.com/posts/1';

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        const data = await response.json();
        if (apiResult) apiResult.textContent = '✅ Respuesta GET exitosa:\n' + JSON.stringify(data, null, 2);
    } catch (error) {
        if (apiResult) apiResult.textContent = '❌ Error al obtener datos: ' + error.message;
        console.error('Error GET:', error);
    }
});

postDataBtn?.addEventListener('click', async () => {
    if (apiResult) apiResult.textContent = 'Enviando datos (POST)...';
    const API_URL = 'https://jsonplaceholder.typicode.com/posts';

    const dataToSend = {
        title: 'foo',
        body: 'bar',
        userId: 1,
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataToSend),
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        if (apiResult) apiResult.textContent = '✅ Respuesta POST exitosa (Recurso Creado):\n' + JSON.stringify(data, null, 2);
    } catch (error) {
        if (apiResult) apiResult.textContent = '❌ Error al enviar datos: ' + error.message;
        console.error('Error POST:', error);
    }
});


document.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');

    if (welcomeContainer) {
        if (currentUser) {
            if (welcomeMessage) welcomeMessage.textContent = `👋 Bienvenido, ${currentUser}`;
            showView('welcome');
        } else {
            window.location.href = 'index.html';
        }
        return;
    }

    if (loginContainer) {
        if (currentUser) {
            window.location.href = 'ingreso.html';
        } else {
            showView('login');
        }
        return;
    }

    if (registerContainer) {
        showView('register');
        return;
    }
});