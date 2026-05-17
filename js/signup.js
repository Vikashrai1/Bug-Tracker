document.getElementById('homeBtn').addEventListener('click', () => {
    window.location.href = 'home.html';
});

document.getElementById('loginBtn').addEventListener('click', () => {
    window.location.href = 'index.html';
});

document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const companyId = document.getElementById('companyId').value || null;

    try {
        const response = await fetch('http://localhost:3000/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role, companyId })
        });
        const result = await response.json();
        if (response.ok) {
            alert(`Signup successful for ${result.email}! Please login.`);
            window.location.href = 'index.html';
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        alert('Error signing up: ' + error.message);
    }

    document.getElementById('signupForm').reset();
});