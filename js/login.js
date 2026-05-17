document.getElementById('homeBtn').addEventListener('click', () => {
    window.location.href = 'home.html';
});

document.getElementById('signupBtn').addEventListener('click', () => {
    window.location.href = 'signup.html';
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();
        if (response.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('userId', result.id);
            localStorage.setItem('role', result.role);
            localStorage.setItem('companyId', result.companyId);
            alert('Login successful!');
            if (result.role === 'manager') {
                window.location.href = 'manager.html';
            } else {
                window.location.href = 'developer.html';
            }
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        alert('Error logging in: ' + error.message);
    }
});