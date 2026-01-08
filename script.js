// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const body = document.body;

// Theme Toggle
const currentTheme = localStorage.getItem('theme');
if (currentTheme) {
    body.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'dark') {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isDark = body.getAttribute('data-theme') === 'dark';
        if (isDark) {
            body.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    });
}

// Mobile Menu
if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Data Handling
const STORAGE_KEY = 'blood_donors';

function getDonors() {
    const donors = localStorage.getItem(STORAGE_KEY);
    return donors ? JSON.parse(donors) : [];
}

function saveDonor(donor) {
    const donors = getDonors();
    donors.push(donor);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(donors));
}

function updateDonorList(donors) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(donors));
}

function deleteDonor(id) {
    const donors = getDonors();
    const updatedDonors = donors.filter(d => d.id !== id);
    updateDonorList(updatedDonors);
}

// Contact Form Logic
const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        contactForm.reset();
        showToast('Message sent successfully! We will get back to you soon.');
    });
}

function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

// Registration Form Logic
const registrationForm = document.getElementById('registration-form');

if (registrationForm) {
    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const age = document.getElementById('age').value;
        const gender = document.getElementById('gender').value;
        const bloodGroup = document.getElementById('blood-group').value;
        const phone = document.getElementById('phone').value;
        const email = document.getElementById('email').value;
        const city = document.getElementById('city').value;
        const lastDonation = document.getElementById('last-donation').value;

        // Simple Validation
        if (age < 18 || age > 65) {
            alert('Age must be between 18 and 65.');
            return;
        }

        if (phone.length !== 10) {
            alert('Please enter a valid 10-digit phone number.');
            return;
        }

        const donor = {
            id: generateId(),
            name,
            age,
            gender,
            bloodGroup,
            phone,
            email,
            city,
            lastDonation
        };

        saveDonor(donor);
        registrationForm.reset();
        showToast('Registration successful! Thank you for being a donor.');
    });
}

// Admin Logic
const donorsTableBody = document.querySelector('#donors-table tbody');
const noDonorsMsg = document.getElementById('no-donors-msg');

if (donorsTableBody) {
    loadDonorsTable();
}

function loadDonorsTable() {
    const donors = getDonors();
    donorsTableBody.innerHTML = '';

    if (donors.length === 0) {
        if (noDonorsMsg) noDonorsMsg.style.display = 'block';
        return;
    } else {
        if (noDonorsMsg) noDonorsMsg.style.display = 'none';
    }

    donors.forEach(donor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${donor.name}</td>
            <td>${donor.age}</td>
            <td>${donor.gender}</td>
            <td>${donor.bloodGroup}</td>
            <td>${donor.city}</td>
            <td>${donor.phone}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editDonor('${donor.id}')"><i class="fas fa-edit"></i></button>
                <button class="action-btn delete-btn" onclick="deleteDonorHandler('${donor.id}')"><i class="fas fa-trash"></i></button>
            </td>
        `;
        donorsTableBody.appendChild(row);
    });
}

// Make functions global so they can be called from HTML onclick
window.deleteDonorHandler = function(id) {
    if (confirm('Are you sure you want to delete this donor?')) {
        deleteDonor(id);
        loadDonorsTable();
        showToast('Donor deleted successfully.');
    }
};

window.editDonor = function(id) {
    const donors = getDonors();
    const donor = donors.find(d => d.id === id);
    if (!donor) return;

    // Simple prompt-based edit (for simplicity in mini-project)
    const name = prompt('Edit Name:', donor.name);
    if (name === null) return; // Cancelled
    
    const age = prompt('Edit Age:', donor.age);
    const city = prompt('Edit City:', donor.city);
    const phone = prompt('Edit Phone:', donor.phone);

    if (name && age && city && phone) {
        donor.name = name;
        donor.age = age;
        donor.city = city;
        donor.phone = phone;
        
        // Update in storage
        const updatedDonors = donors.map(d => d.id === id ? donor : d);
        updateDonorList(updatedDonors);
        loadDonorsTable();
        showToast('Donor details updated.');
    } else {
        alert('All fields are required!');
    }
};

// Search Logic
const searchForm = document.getElementById('search-form');
const resultsSection = document.getElementById('results-section');
const resultsContainer = document.getElementById('results-container');

if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const bloodGroup = document.getElementById('search-blood-group').value;
        const city = document.getElementById('search-city').value.toLowerCase().trim();
        
        const donors = getDonors();
        
        const matchingDonors = donors.filter(donor => {
            return donor.bloodGroup === bloodGroup && donor.city.toLowerCase().includes(city);
        });
        
        displayResults(matchingDonors);
    });
}

function displayResults(donors) {
    resultsSection.style.display = 'block';
    resultsContainer.innerHTML = '';
    
    if (donors.length === 0) {
        resultsContainer.innerHTML = '<p>No donors found matching your criteria.</p>';
        return;
    }
    
    donors.forEach(donor => {
        const card = document.createElement('div');
        card.className = 'feature-card';
        card.style.width = '100%';
        card.style.maxWidth = '300px';
        card.style.textAlign = 'left';
        card.style.margin = '0';
        
        card.innerHTML = `
            <div style="text-align: center; margin-bottom: 1rem;">
                <i class="fas fa-user-circle" style="font-size: 3rem; color: var(--primary-color);"></i>
            </div>
            <h4>${donor.name}</h4>
            <p><strong>Blood Group:</strong> ${donor.bloodGroup}</p>
            <p><strong>Age:</strong> ${donor.age}</p>
            <p><strong>Gender:</strong> ${donor.gender}</p>
            <p><strong>City:</strong> ${donor.city}</p>
            <p><strong>Phone:</strong> ${donor.phone}</p>
            <p><strong>Last Donation:</strong> ${donor.lastDonation || 'N/A'}</p>
            <a href="tel:${donor.phone}" class="btn btn-primary" style="display: block; text-align: center; margin-top: 1rem;">Contact Donor</a>
        `;
        
        resultsContainer.appendChild(card);
    });
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}
