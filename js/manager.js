const managerId = localStorage.getItem('userId');
const token = localStorage.getItem('token');

async function loadCompanies() {
    if (!managerId || !token) {
        alert('Please login first');
        window.location.href = 'index.html';
        return;
    }
    try {
        const response = await fetch(`http://localhost:3000/companies/${managerId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const companies = await response.json();
        if (!response.ok) throw new Error(companies.error || 'Failed to load companies');
        const companyList = document.getElementById('companyList');
        companyList.innerHTML = '';
        companies.forEach(company => {
            const li = document.createElement('li');
            li.innerHTML = `${company.name} - <a href="company.html?id=${company._id}" class="manage-link">Manage</a>`;
            companyList.appendChild(li);
        });
    } catch (error) {
        alert('Error loading companies: ' + error.message);
    }
}

document.getElementById('createCompanyForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('companyName').value;
    const description = document.getElementById('companyDescription').value;

    try {
        const response = await fetch('http://localhost:3000/companies', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name, description })
        });
        const result = await response.json();
        if (response.ok) {
            alert(`Company created: ${result.name}`);
            loadCompanies();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        alert('Error creating company: ' + error.message);
    }

    document.getElementById('createCompanyForm').reset();
});

document.getElementById('homeBtn').addEventListener('click', () => {
    window.location.href = 'home.html';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

loadCompanies();