document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const logoutBtn = document.getElementById('logoutBtn');

    // Check if user is logged in
    const token = localStorage.getItem('api_token');
    if (token) {
        document.body.classList.add('logged-in');
        const userName = localStorage.getItem('user_name');
        if (document.getElementById('userNameDisplay')) {
            document.getElementById('userNameDisplay').textContent = userName;
        }
    } else {
        document.body.classList.add('logged-out');
        if (window.location.pathname.includes('appointments.html') || window.location.pathname.includes('create-appointment.html')) {
            //   window.location.href = 'login.html';
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const msgEl = document.getElementById('loginMessage');

            try {
                const data = await ApiClient.post('/api/login', { email, password });
                if (data.success) {
                    localStorage.setItem('api_token', data.token);
                    localStorage.setItem('user_name', data.user.name);
                    localStorage.setItem('user_role', data.user.role || 'patient');

                    if (data.user.role === 'provider') {
                        window.location.href = 'doctor-dashboard.html';
                    } else {
                        window.location.href = 'index.html';
                    }
                }
            } catch (error) {
                msgEl.className = 'message error';
                msgEl.textContent = error.message;
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const password_confirmation = document.getElementById('password_confirmation').value;
            const msgEl = document.getElementById('registerMessage');

            const roleEl = document.querySelector('.role-option.active');
            const role = roleEl && roleEl.id === 'roleProvider' ? 'provider' : 'patient';

            try {
                const data = await ApiClient.post('/api/register', {
                    name, email, password, password_confirmation, role
                });
                if (data.success) {
                    localStorage.setItem('api_token', data.token);
                    localStorage.setItem('user_name', data.user.name);
                    localStorage.setItem('user_role', data.user.role || role);

                    if ((data.user.role || role) === 'provider') {
                        window.location.href = 'doctor-dashboard.html';
                    } else {
                        window.location.href = 'index.html';
                    }
                }
            } catch (error) {
                msgEl.className = 'message error';
                msgEl.textContent = error.message;
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('api_token');
            localStorage.removeItem('user_name');
            localStorage.removeItem('user_role');
            window.location.href = 'login.html';
        });
    }
    function getCurrentUserRole() {
        return localStorage.getItem('user_role');
    }

    function requirePatient() {
        const role = getCurrentUserRole();

        if (role !== 'patient') {
            window.location.href = 'index.html';
        }
    }

    function requireProvider() {
        const role = getCurrentUserRole();

        if (role !== 'provider') {
            window.location.href = 'index.html';
        }
    }
});
