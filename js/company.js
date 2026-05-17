const token = localStorage.getItem('token');
const companyId = new URLSearchParams(window.location.search).get('id');

async function loadCompanyDetails() {
    if (!token || !companyId) {
        alert('Please login or select a company');
        window.location.href = 'index.html';
        return;
    }
    try {
        console.log('Fetching company with ID:', companyId);
        const companyResponse = await fetch(`http://localhost:3000/companies/company/${companyId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('Response Status:', companyResponse.status);
        const company = await companyResponse.json();
        if (!companyResponse.ok) throw new Error(company.error || 'Failed to load company details');
        document.getElementById('companyName').textContent = `Manage ${company.name}`;
        document.getElementById('companyDescription').textContent = company.description || 'No description available';

        const bugsResponse = await fetch(`http://localhost:3000/bugs/company/${companyId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const bugs = await bugsResponse.json();
        if (!bugsResponse.ok) throw new Error(bugs.error || 'Failed to load bugs');
        
        const bugList = document.getElementById('bugList');
        bugList.innerHTML = '';
        bugs.forEach(async bug => {
            const reportedBy = await fetchUser(bug.reportedBy);
            const assignedTo = bug.assignedTo ? await fetchUser(bug.assignedTo) : 'Unassigned';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${bug._id}</td>
                <td>${bug.title}</td>
                <td class="priority-${bug.priority.toLowerCase()}">${bug.priority}</td>
                <td class="status-${bug.status.toLowerCase().replace(' ', '-')}">${bug.status}</td>
                <td>${reportedBy}</td>
                <td>
                    <form class="action-form" data-bug-id="${bug._id}">
                        <select name="assignedTo">
                            <option value="">Unassigned</option>
                        </select>
                        <button type="submit">Assign</button>
                    </form>
                </td>
                <td>
                    <form class="action-form" data-bug-id="${bug._id}">
                        <select name="status">
                            <option value="Open" ${bug.status === 'Open' ? 'selected' : ''}>Open</option>
                            <option value="Assigned" ${bug.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
                            <option value="In Progress" ${bug.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Fixed" ${bug.status === 'Fixed' ? 'selected' : ''}>Fixed</option>
                            <option value="Deployed" ${bug.status === 'Deployed' ? 'selected' : ''}>Deployed</option>
                            <option value="Closed" ${bug.status === 'Closed' ? 'selected' : ''}>Closed</option>
                            <option value="Reopened" ${bug.status === 'Reopened' ? 'selected' : ''}>Reopened</option>
                        </select>
                        <button type="submit">Update Status</button>
                    </form>
                </td>
            `;
            bugList.appendChild(tr);
            await populateDevelopers(tr.querySelector('select[name="assignedTo"]'), bug.assignedTo);
        });
    } catch (error) {
        alert('Error loading company details: ' + error.message);
    }
}

async function fetchUser(userId) {
    try {
        const response = await fetch(`http://localhost:3000/users/${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const user = await response.json();
        if (!response.ok) throw new Error(user.error || 'Failed to fetch user');
        return user.email;
    } catch (error) {
        return 'Unknown';
    }
}

async function populateDevelopers(selectElement, currentAssigned) {
    try {
        const response = await fetch(`http://localhost:3000/users/company/${companyId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const developers = await response.json();
        if (!response.ok) throw new Error(developers.error || 'Failed to fetch developers');
        developers.forEach(dev => {
            const option = document.createElement('option');
            option.value = dev._id;
            option.textContent = dev.email;
            if (dev._id === currentAssigned) option.selected = true;
            selectElement.appendChild(option);
        });
    } catch (error) {
        console.error('Error fetching developers:', error);
    }
}

document.getElementById('addDeveloperForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('developerEmail').value;
    try {
        const response = await fetch(`http://localhost:3000/companies/${companyId}/add-developer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ email })
        });
        const result = await response.json();
        if (response.ok) {
            alert('Developer added successfully');
            loadCompanyDetails();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        alert('Error adding developer: ' + error.message);
    }
    document.getElementById('addDeveloperForm').reset();
});

document.addEventListener('submit', async (e) => {
    if (e.target.classList.contains('action-form')) {
        e.preventDefault();
        const bugId = e.target.dataset.bugId;
        const assignedTo = e.target.querySelector('select[name="assignedTo"]')?.value;
        const status = e.target.querySelector('select[name="status"]')?.value;
        try {
            const response = await fetch(`http://localhost:3000/bugs/${bugId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ assignedTo, status })
            });
            const result = await response.json();
            if (response.ok) {
                alert('Bug updated successfully');
                loadCompanyDetails();
            } else {
                alert('Error: ' + result.error);
            }
        } catch (error) {
            alert('Error updating bug: ' + error.message);
        }
    }
});

document.getElementById('homeBtn').addEventListener('click', () => {
    window.location.href = 'home.html';
});

document.getElementById('managerBtn').addEventListener('click', () => {
    window.location.href = 'manager.html';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

loadCompanyDetails();