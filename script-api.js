// API-connected version of the frontend JavaScript
const API_BASE = 'http://localhost:8080/api';

// Tab switching functionality
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    if (tabName === 'all') {
        loadAllItems();
    }
}

// Image preview functionality
function previewImage(input) {
    const preview = document.getElementById('imagePreview');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        
        reader.readAsDataURL(input.files[0]);
    } else {
        preview.innerHTML = '';
    }
}

// Form submission with API call
document.getElementById('reportForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const type = document.getElementById('itemType').value;
    const description = document.getElementById('description').value;
    const reporter = document.getElementById('reporter').value;
    const contact = document.getElementById('contact').value;
    const location = document.getElementById('location').value;
    const imageFile = document.getElementById('itemImage').files[0];
    
    let imageData = null;
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageData = e.target.result;
            submitItem();
        };
        reader.readAsDataURL(imageFile);
    } else {
        submitItem();
    }
    
    async function submitItem() {
        const item = {
            description: description,
            status: type,
            reporter: reporter,
            contact: contact,
            location: location,
            image: imageData,
            date: new Date().toLocaleDateString()
        };
        
        try {
            const response = await fetch(`${API_BASE}/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(item)
            });
            
            if (response.ok) {
                showMessage('✅ Report added successfully!', 'success');
                document.getElementById('reportForm').reset();
                document.getElementById('imagePreview').innerHTML = '';
            } else {
                showMessage('Error adding report', 'error');
            }
        } catch (error) {
            showMessage('Connection error. Using local storage.', 'error');
            fallbackAddItem(item);
        }
    }
});

// Search with API call
async function searchItems() {
    const keyword = document.getElementById('searchKeyword').value;
    const resultsDiv = document.getElementById('searchResults');
    
    if (!keyword.trim()) {
        resultsDiv.innerHTML = '<div class="message error">Please enter a search keyword</div>';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/search?q=${encodeURIComponent(keyword)}`);
        const items = await response.json();
        
        if (items.length === 0) {
            resultsDiv.innerHTML = '<div class="message error">❌ No matching items found</div>';
        } else {
            resultsDiv.innerHTML = items.map(item => createItemCard(item)).join('');
        }
    } catch (error) {
        resultsDiv.innerHTML = '<div class="message error">Connection error</div>';
    }
}

// Load all items with API call
async function loadAllItems() {
    const resultsDiv = document.getElementById('allResults');
    
    try {
        const response = await fetch(`${API_BASE}/items`);
        const items = await response.json();
        
        if (items.length === 0) {
            resultsDiv.innerHTML = '<div class="message error">No records found</div>';
        } else {
            resultsDiv.innerHTML = items.map(item => createItemCard(item)).join('');
        }
    } catch (error) {
        resultsDiv.innerHTML = '<div class="message error">Connection error</div>';
    }
}

// Close case with API call
async function closeCase(id) {
    try {
        const response = await fetch(`${API_BASE}/close`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: id })
        });
        
        if (response.ok) {
            showMessage('✅ Case closed successfully', 'success');
            const activeTab = document.querySelector('.tab-content.active').id;
            if (activeTab === 'all') {
                loadAllItems();
            }
        } else {
            showMessage('Error closing case', 'error');
        }
    } catch (error) {
        showMessage('Connection error', 'error');
    }
}

// Create item card HTML
function createItemCard(item) {
    return `
        <div class="item-card">
            ${item.image ? `<img src="${item.image}" alt="Item image" class="item-image">` : ''}
            <div class="item-details">
                <div class="item-header">
                    <span class="item-id">ID: ${item.id}</span>
                    <span class="status ${item.status.toLowerCase()}">${item.status}</span>
                    ${item.location ? `<span class="location-badge">📍 ${item.location}</span>` : ''}
                </div>
                <div class="item-description">${item.description}</div>
                <div class="item-reporter">Reporter: ${item.reporter}</div>
                ${item.contact ? `<div class="contact-info">📞 ${item.contact}</div>` : ''}
                ${item.date ? `<div class="contact-info">📅 ${item.date}</div>` : ''}
                ${item.status !== 'Closed' ? `<button class="close-btn" onclick="closeCase(${item.id})">Close Case</button>` : ''}
            </div>
        </div>
    `;
}

// Show message
function showMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = text;
    
    const activeTab = document.querySelector('.tab-content.active');
    activeTab.insertBefore(messageDiv, activeTab.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Fallback functions for offline mode
let localItems = [];
let localNextId = 1;

function fallbackAddItem(item) {
    item.id = localNextId++;
    localItems.push(item);
    showMessage('✅ Report added (offline mode)', 'success');
    document.getElementById('reportForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
}