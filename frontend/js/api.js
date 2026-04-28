const BASE_URL = 'http://localhost:5000/api';

const api = {
    // API utility to handle fetch and auth token
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const defaultHeaders = {
            'Content-Type': 'application/json'
        };

        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        };

        // If FormData is passed, we shouldn't set Content-Type manually so browser sets the boundary
        if (options.body instanceof FormData) {
            delete config.headers['Content-Type'];
        }

        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'API Error');
            }
            return data;
        } catch (error) {
            console.error('API Request Failed:', error);
            throw error;
        }
    },

    // Auth hooks
    login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    },

    register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    // Events
    getEvents(search = '') {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        return this.request(`/events${query}`);
    },

    getEventById(id) {
        return this.request(`/events/${id}`);
    },

    trackEventView(id) {
        return this.request(`/events/${id}/view`, {
            method: 'POST'
        });
    },

    getRecommendations() {
        return this.request('/events/recommendations');
    },

    createEvent(eventData) {
        return this.request('/events', {
            method: 'POST',
            body: eventData // Form Data
        });
    },

    updateEvent(id, eventData) {
        return this.request(`/events/${id}`, {
            method: 'PUT',
            body: eventData // Form Data
        });
    },

    deleteEvent(id) {
        return this.request(`/events/${id}`, {
            method: 'DELETE'
        });
    },

    // Registrations
    registerForEvent(eventId) {
        return this.request(`/registrations/${eventId}`, {
            method: 'POST'
        });
    },

    getMyRegistrations() {
        return this.request('/registrations/me');
    },

    getAllRegistrations() {
        return this.request('/registrations');
    }
};

// UI Utils
const ui = {
    showLoader(containerId) {
        document.getElementById(containerId).innerHTML = '<div class="loader"></div>';
    },

    showAlert(message, type = 'error') {
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) existingAlert.remove();

        const alertDiv = document.createElement('div');
        alertDiv.className = `alert ${type}`;
        alertDiv.textContent = message;

        const mainContent = document.querySelector('.main-content');
        mainContent.insertBefore(alertDiv, mainContent.firstChild);

        setTimeout(() => alertDiv.remove(), 4000);
    },

    updateNav() {
        const user = JSON.parse(localStorage.getItem('user'));
        const savedTheme = localStorage.getItem('theme');
        
        if (savedTheme === 'light') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
        
        // Remove existing hardcoded header if it exists
        const existingHeader = document.querySelector('header');
        if (existingHeader) existingHeader.remove();

        const currentPath = window.location.pathname;

        const header = document.createElement('header');
        header.innerHTML = `
            <a href="index.html" class="logo">Eventify</a>
            <button class="menu-toggle" id="mobile-menu-btn" aria-label="Toggle Menu">
                ☰
            </button>
            <nav>
                <ul id="nav-links">
                    <li><button id="theme-toggle" class="btn" style="background:transparent; border:1px solid var(--border); padding:0.4rem 0.8rem; margin-right:1rem; color:var(--text-main);">
                        ${savedTheme === 'light' ? '🌙 Dark' : '☀️ Light'}
                    </button></li>
                    <li><a href="index.html" class="${currentPath.endsWith('index.html') || currentPath.endsWith('/') ? 'active' : ''}">Home</a></li>
                    ${user ? `
                        ${user.role === 'admin' 
                            ? `<li><a href="admin-dashboard.html" class="${currentPath.endsWith('admin-dashboard.html') ? 'active' : ''}">Admin Dashboard</a></li>` 
                            : `<li><a href="user-dashboard.html" class="${currentPath.endsWith('user-dashboard.html') ? 'active' : ''}">My Dashboard</a></li>`
                        }
                        <li><span style="color:var(--text-muted);margin-right:1rem;">Hi, ${user.name}</span><a href="#" id="logout-btn" class="btn">Logout</a></li>
                    ` : `
                        <li><a href="login.html" class="${currentPath.endsWith('login.html') ? 'active' : ''}">Login</a></li>
                        <li><a href="register.html" class="btn">Register</a></li>
                    `}
                </ul>
            </nav>
        `;
        document.body.insertBefore(header, document.body.firstChild);

        if (user) {
            document.getElementById('logout-btn')?.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'index.html';
            });
        }

        // Toggle logic
        document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
            document.getElementById('nav-links').classList.toggle('show');
        });

        document.getElementById('theme-toggle')?.addEventListener('click', (e) => {
            e.preventDefault();
            const isLight = document.body.classList.toggle('light-theme');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            e.target.textContent = isLight ? '🌙 Dark' : '☀️ Light';
        });

        // Add Footer if not present
        const existingFooter = document.querySelector('footer');
        if (!existingFooter) {
            const footer = document.createElement('footer');
            footer.className = 'site-footer';
            footer.innerHTML = `
                <div class="footer-content">
                    <div class="footer-brand">
                        <h2>Eventify</h2>
                        <p>Your premium platform for unforgettable experiences.</p>
                    </div>
                    <ul class="footer-links">
                        <li><a href="about.html">About Us</a></li>
                        <li><a href="contact.html">Contact</a></li>
                        <li><a href="privacy.html">Privacy Policy</a></li>
                        <li><a href="terms.html">Terms of Service</a></li>
                    </ul>
                </div>
                    <div class="social-links" style="margin-top: 1.5rem; display: flex; justify-content: flex-start; gap: 1.5rem;">
                        <a href="https://twitter.com" target="_blank" style="color: var(--text-muted); font-size: 1.5rem; text-decoration: none; transition: color 0.3s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'">𝕏</a>
                        <a href="https://instagram.com" target="_blank" style="color: var(--text-muted); font-size: 1.5rem; text-decoration: none; transition: color 0.3s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'">📷</a>
                        <a href="https://linkedin.com" target="_blank" style="color: var(--text-muted); font-size: 1.5rem; text-decoration: none; font-weight: bold; transition: color 0.3s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'">in</a>
                    </div>
                </div>
                <div class="footer-bottom">
                    &copy; ${new Date().getFullYear()} Eventify. All rights reserved. Built with modern aesthetics.<br>
                    <span style="font-size: 0.85rem; color: var(--primary); margin-top: 5px; display: inline-block;">Developed by Srivalli</span>
                </div>
            `;
            document.body.appendChild(footer);
        }
    },
    
    getImageUrl(filename, eventName = '') {
        if (!filename || filename === 'no-photo.jpg') {
            const samples = ['tech.png', 'music.png', 'workshop.png'];
            if (eventName) {
                const charCode = eventName.charCodeAt(0) || 0;
                return `images/${samples[charCode % samples.length]}`;
            }
            return `images/${samples[Math.floor(Math.random() * samples.length)]}`;
        }
        return `http://localhost:5000/uploads/${filename}`;
    }
};
