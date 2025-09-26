// In-memory storage for demo (replace with backend API calls)
let items = [];
let nextId = 1;

// Tab switching functionality
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Load data for specific tabs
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

// Form submission
document.getElementById('reportForm').addEventListener('submit', function(e) {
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
            saveItem();
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveItem();
    }
    
    function saveItem() {
        const item = {
            id: nextId++,
            description: description,
            status: type,
            reporter: reporter,
            contact: contact,
            location: location,
            image: imageData,
            date: new Date().toLocaleDateString()
        };
        
        items.push(item);
        
        showMessage('✅ Report added successfully!', 'success');
        
        // Clear form
        document.getElementById('reportForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
    }
});

// Search functionality
function searchItems() {
    const keyword = document.getElementById('searchKeyword').value.toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    
    if (!keyword.trim()) {
        resultsDiv.innerHTML = '<div class="message error">Please enter a search keyword</div>';
        return;
    }
    
    const matchedItems = items.filter(item => 
        item.description.toLowerCase().includes(keyword)
    );
    
    if (matchedItems.length === 0) {
        resultsDiv.innerHTML = '<div class="message error">❌ No matching items found</div>';
    } else {
        resultsDiv.innerHTML = matchedItems.map(item => createItemCard(item)).join('');
    }
}

// Load all items
function loadAllItems() {
    const resultsDiv = document.getElementById('allResults');
    
    if (items.length === 0) {
        resultsDiv.innerHTML = '<div class="message error">No records found</div>';
    } else {
        resultsDiv.innerHTML = items.map(item => createItemCard(item)).join('');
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

// Close case functionality
function closeCase(id) {
    const item = items.find(item => item.id === id);
    if (item) {
        if (item.status === 'Closed') {
            showMessage('Case is already closed', 'error');
        } else {
            item.status = 'Closed';
            showMessage('✅ Case closed successfully', 'success');
            // Refresh current view
            const activeTab = document.querySelector('.tab-content.active').id;
            if (activeTab === 'all') {
                loadAllItems();
            }
        }
    }
}

// Show message
function showMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = text;
    
    const activeTab = document.querySelector('.tab-content.active');
    activeTab.insertBefore(messageDiv, activeTab.firstChild);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Initialize with some sample data
items = [
    { 
        id: 1, 
        description: "Blue backpack with laptop and charger", 
        status: "Lost", 
        reporter: "Rahul Patel", 
        contact: "9876543210",
        location: "Library",
        date: "2024-01-15"
    },
    { 
        id: 2, 
        description: "iPhone 13 Pro in black case with screen protector", 
        status: "Found", 
        reporter: "Priya Shah", 
        contact: "9876543211",
        location: "Cafeteria",
        date: "2024-01-16"
    },
    { 
        id: 3, 
        description: "Red water bottle with Parul University sticker", 
        status: "Closed", 
        reporter: "Amit Kumar", 
        contact: "9876543212",
        location: "Sports Complex",
        date: "2024-01-14"
    }
];
nextId = 4;