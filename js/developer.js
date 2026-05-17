const userId = localStorage.getItem('userId');
const companyId = localStorage.getItem('companyId');
const token = localStorage.getItem('token');

async function loadBugs() {
    if (!userId || !token) {
        alert('Please login first');
        window.location.href = 'index.html';
        return;
    }
    try {
        const response = await fetch(`http://localhost:3000/bugs/developer/${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const bugs = await response.json();
        if (!response.ok) throw new Error(bugs.error || 'Failed to load bugs');
        const bugList = document.getElementById('bugList');
        bugList.innerHTML = '';
        bugs.forEach(bug => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${bug._id}</td>
                <td>${bug.title}</td>
                <td class="priority-${bug.priority.toLowerCase()}">${bug.priority}</td>
                <td class="status-${bug.status.toLowerCase().replace(' ', '-')}">${bug.status}</td>
                <td><a href="bug.html?id=${bug._id}" class="action-link">View/Fix</a></td>
            `;
            bugList.appendChild(tr);
        });
    } catch (error) {
        alert('Error loading bugs: ' + error.message);
    }
}

document.getElementById('bugReportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('bugTitle').value;
    const description = document.getElementById('bugDescription').value;
    const code = document.getElementById('bugCode').value;
    const priority = document.getElementById('bugPriority').value;
    const environment = document.getElementById('bugEnvironment').value;
    const steps = document.getElementById('bugSteps').value;
    const image = document.getElementById('bugImage').files[0];

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('code', code);
    formData.append('priority', priority);
    formData.append('environment', environment);
    formData.append('steps', steps);
    formData.append('companyId', companyId);
    if (image) formData.append('image', image);

    try {
        const response = await fetch('http://localhost:3000/bugs', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        const result = await response.json();
        if (response.ok) {
            alert(`Bug reported: ${result.title}`);
            loadBugs();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        alert('Error reporting bug: ' + error.message);
    }

    document.getElementById('bugReportForm').reset();
});

document.getElementById('homeBtn').addEventListener('click', () => {
    window.location.href = 'home.html';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

loadBugs();