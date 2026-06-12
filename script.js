// ========================================
// AI CUSTOMER SUPPORT PLATFORM - MAIN LOGIC
// ========================================

// -------------------- DATA MODELS --------------------
class TicketSystem {
    constructor() {
        this.tickets = this.loadTickets();
        this.knowledgeBase = this.loadKnowledgeBase();
    }

    loadTickets() {
        const stored = localStorage.getItem('ai_tickets');
        if (stored) return JSON.parse(stored);
        
        // Sample data
        return [
            { id: 'TKT-001', title: 'Cannot login to account', description: 'Getting error 504 when trying to login', priority: 'high', status: 'open', createdAt: new Date('2026-06-10'), customer: 'john@email.com' },
            { id: 'TKT-002', title: 'Billing discrepancy', description: 'Charged twice for subscription', priority: 'urgent', status: 'in-progress', createdAt: new Date('2026-06-11'), customer: 'sarah@email.com' },
            { id: 'TKT-003', title: 'Feature request: Dark mode', description: 'Would love dark mode in the app', priority: 'low', status: 'resolved', createdAt: new Date('2026-06-09'), customer: 'mike@email.com' },
            { id: 'TKT-004', title: 'Payment gateway error', description: 'PayPal integration failing', priority: 'high', status: 'in-progress', createdAt: new Date('2026-06-12'), customer: 'alex@email.com' }
        ];
    }

    loadKnowledgeBase() {
        return [
            { id: 1, title: 'How to reset your password', category: 'Account', content: 'Go to login page → Click "Forgot Password" → Follow email instructions', views: 1245, helpful: 892 },
            { id: 2, title: 'Billing and subscription management', category: 'Billing', content: 'Access Settings → Subscription → Update payment method or cancel', views: 987, helpful: 756 },
            { id: 3, title: 'Integrating API with your app', category: 'Technical', content: 'Use our REST API at api.example.com/v1 with your API key', views: 543, helpful: 421 },
            { id: 4, title: 'Troubleshooting login issues', category: 'Account', content: 'Clear cache, check internet, ensure correct credentials', views: 876, helpful: 654 },
            { id: 5, title: 'Understanding our pricing plans', category: 'Billing', content: 'We offer Basic ($29/mo), Pro ($99/mo), Enterprise (custom)', views: 1234, helpful: 987 }
        ];
    }

    saveTickets() {
        localStorage.setItem('ai_tickets', JSON.stringify(this.tickets));
    }

    addTicket(ticket) {
        const newTicket = {
            id: `TKT-${String(this.tickets.length + 1).padStart(3, '0')}`,
            ...ticket,
            status: 'open',
            createdAt: new Date()
        };
        this.tickets.unshift(newTicket);
        this.saveTickets();
        return newTicket;
    }

    updateTicketStatus(id, status) {
        const ticket = this.tickets.find(t => t.id === id);
        if (ticket) {
            ticket.status = status;
            this.saveTickets();
        }
    }

    getStats() {
        return {
            open: this.tickets.filter(t => t.status === 'open').length,
            inProgress: this.tickets.filter(t => t.status === 'in-progress').length,
            resolved: this.tickets.filter(t => t.status === 'resolved').length
        };
    }
}

// -------------------- AI Chatbot Logic --------------------
class AIChatbot {
    constructor() {
        this.responses = {
            'login': "I can help with login issues. Have you tried resetting your password? If that doesn't work, please check our knowledge base article #1.",
            'password': "To reset your password, click 'Forgot Password' on the login page. You'll receive an email with reset instructions within 2 minutes.",
            'billing': "I understand billing concerns are important. Please check your subscription status in Settings → Billing. Would you like me to create a support ticket for this?",
            'api': "Our API documentation is available at docs.example.com. You'll need an API key from your account dashboard. Let me know if you need specific endpoints!",
            'payment': "Payment issues? First verify your payment method is valid. If the problem persists, I can escalate this to our billing team.",
            'technical': "For technical issues, please provide error messages or screenshots. Our knowledge base has troubleshooting guides for common problems.",
            'default': "I'm here to help! Could you provide more details about your issue? You can also search our knowledge base or create a support ticket."
        };
    }

    getResponse(message) {
        const msg = message.toLowerCase();
        
        // Intent detection
        if (msg.includes('login') || msg.includes('sign in') || msg.includes('access')) {
            return this.responses.login;
        } else if (msg.includes('password') || msg.includes('forgot')) {
            return this.responses.password;
        } else if (msg.includes('bill') || msg.includes('charge') || msg.includes('refund')) {
            return this.responses.billing;
        } else if (msg.includes('api') || msg.includes('integration')) {
            return this.responses.api;
        } else if (msg.includes('payment') || msg.includes('card')) {
            return this.responses.payment;
        } else if (msg.includes('error') || msg.includes('bug') || msg.includes('crash')) {
            return this.responses.technical;
        } else {
            return this.responses.default;
        }
    }

    suggestArticles(message) {
        const keywords = message.toLowerCase().split(' ');
        const relevant = ticketSystem.knowledgeBase.filter(article => 
            keywords.some(keyword => article.title.toLowerCase().includes(keyword) || 
                                    article.category.toLowerCase().includes(keyword))
        ).slice(0, 3);
        return relevant;
    }
}

// -------------------- Particles Animation --------------------
function createParticles() {
    const container = document.querySelector('.particles-container');
    if (!container) return;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.width = `${Math.random() * 3 + 1}px`;
        particle.style.height = particle.style.width;
        particle.style.animationDelay = `${Math.random() * 20}s`;
        particle.style.animationDuration = `${Math.random() * 10 + 10}s`;
        container.appendChild(particle);
    }
}

// -------------------- Dashboard Functions --------------------
function updateDashboard() {
    const stats = ticketSystem.getStats();
    const openCountElem = document.getElementById('openTicketsCount');
    if (openCountElem) {
        openCountElem.textContent = stats.open + stats.inProgress;
    }
    
    // Render recent tickets
    const recentContainer = document.getElementById('recentTickets');
    if (recentContainer) {
        recentContainer.innerHTML = ticketSystem.tickets.slice(0, 5).map(ticket => `
            <div class="ticket-item" onclick="viewTicket('${ticket.id}')">
                <div class="ticket-info">
                    <h4>${ticket.title}</h4>
                    <p>${ticket.description.substring(0, 80)}...</p>
                    <small>Created: ${new Date(ticket.createdAt).toLocaleDateString()}</small>
                </div>
                <div class="ticket-priority priority-${ticket.priority}">${ticket.priority}</div>
            </div>
        `).join('');
    }
    
    // Render trending issues for dashboard
    const trendingElem = document.getElementById('trendingIssues');
    if (trendingElem) {
        trendingElem.innerHTML = `
            <div class="trending-item"><i class="fas fa-fire"></i> Login issues (234 reports)</div>
            <div class="trending-item"><i class="fas fa-credit-card"></i> Payment failures (187 reports)</div>
            <div class="trending-item"><i class="fas fa-sync"></i> API timeout (143 reports)</div>
        `;
    }
}

// -------------------- Tickets Page Functions --------------------
let currentFilter = 'all';

function renderTickets() {
    const container = document.getElementById('ticketsList');
    if (!container) return;
    
    let filtered = ticketSystem.tickets;
    if (currentFilter !== 'all') {
        filtered = ticketSystem.tickets.filter(t => t.status === currentFilter);
    }
    
    container.innerHTML = filtered.map(ticket => `
        <div class="ticket-item" onclick="viewTicket('${ticket.id}')">
            <div class="ticket-info">
                <h4>${ticket.id} - ${ticket.title}</h4>
                <p>${ticket.description.substring(0, 100)}...</p>
                <small>${new Date(ticket.createdAt).toLocaleString()}</small>
            </div>
            <div>
                <div class="ticket-priority priority-${ticket.priority}">${ticket.priority}</div>
                <small>Status: ${ticket.status}</small>
            </div>
        </div>
    `).join('');
}

function viewTicket(id) {
    const ticket = ticketSystem.tickets.find(t => t.id === id);
    if (ticket) {
        alert(`Ticket ${ticket.id}\nTitle: ${ticket.title}\nStatus: ${ticket.status}\nPriority: ${ticket.priority}\n\n${ticket.description}`);
    }
}

function createTicket(event) {
    event.preventDefault();
    const title = document.getElementById('ticketTitle').value;
    const priority = document.getElementById('ticketPriority').value;
    const description = document.getElementById('ticketDesc').value;
    
    const newTicket = ticketSystem.addTicket({ title, priority, description, customer: 'user@example.com' });
    alert(`Ticket ${newTicket.id} created successfully!`);
    document.getElementById('ticketModal').style.display = 'none';
    document.getElementById('ticketForm').reset();
    renderTickets();
    updateDashboard();
}

// -------------------- Chat Functions --------------------
let chatHistory = [];

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message
    addMessageToChat(message, 'user');
    chatHistory.push({ role: 'user', content: message });
    
    // Get AI response
    const aiResponse = aiChatbot.getResponse(message);
    setTimeout(() => {
        addMessageToChat(aiResponse, 'ai');
        chatHistory.push({ role: 'assistant', content: aiResponse });
        
        // Suggest articles
        const suggestions = aiChatbot.suggestArticles(message);
        if (suggestions.length > 0) {
            const suggestionHtml = suggestions.map(s => 
                `<div class="quick-reply" onclick="searchKnowledge('${s.title}')">📖 ${s.title}</div>`
            ).join('');
            document.getElementById('quickReplies').innerHTML = suggestionHtml;
        }
    }, 500);
    
    input.value = '';
}

function addMessageToChat(content, type) {
    const container = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type === 'user' ? 'user-message' : 'ai-message'}`;
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas ${type === 'user' ? 'fa-user' : 'fa-robot'}"></i>
        </div>
        <div class="message-content">
            <p>${content}</p>
        </div>
    `;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

function searchKnowledge(query) {
    document.getElementById('kbSearch').value = query;
    if (window.location.pathname.includes('knowledge.html')) {
        searchArticles();
    } else {
        window.location.href = 'knowledge.html';
    }
}

// -------------------- Knowledge Base Functions --------------------
function renderKnowledgeBase() {
    const categoriesContainer = document.getElementById('categoriesGrid');
    const articlesContainer = document.getElementById('articlesGrid');
    
    if (categoriesContainer) {
        const categories = [...new Set(ticketSystem.knowledgeBase.map(a => a.category))];
        categoriesContainer.innerHTML = categories.map(cat => `
            <div class="category-card glass" onclick="filterByCategory('${cat}')">
                <i class="fas ${cat === 'Account' ? 'fa-user' : cat === 'Billing' ? 'fa-credit-card' : 'fa-code'}"></i>
                <h3>${cat}</h3>
                <p>${ticketSystem.knowledgeBase.filter(a => a.category === cat).length} articles</p>
            </div>
        `).join('');
    }
    
    if (articlesContainer) {
        renderArticles(ticketSystem.knowledgeBase);
    }
}

function renderArticles(articles) {
    const container = document.getElementById('articlesGrid');
    if (!container) return;
    
    container.innerHTML = articles.map(article => `
        <div class="article-card glass" onclick="viewArticle(${article.id})">
            <h4>${article.title}</h4>
            <p>${article.content.substring(0, 100)}...</p>
            <small>👁️ ${article.views} views | 👍 ${article.helpful} found helpful</small>
        </div>
    `).join('');
}

function searchArticles() {
    const query = document.getElementById('kbSearch').value.toLowerCase();
    const filtered = ticketSystem.knowledgeBase.filter(article => 
        article.title.toLowerCase().includes(query) || 
        article.content.toLowerCase().includes(query)
    );
    renderArticles(filtered);
}

function filterByCategory(category) {
    const filtered = ticketSystem.knowledgeBase.filter(a => a.category === category);
    renderArticles(filtered);
}

function viewArticle(id) {
    const article = ticketSystem.knowledgeBase.find(a => a.id === id);
    if (article) {
        document.getElementById('articleTitle').textContent = article.title;
        document.getElementById('articleContent').innerHTML = `
            <p>${article.content}</p>
            <hr>
            <small>Category: ${article.category} | Views: ${article.views} | Helpful: ${article.helpful}</small>
        `;
        document.getElementById('articleModal').style.display = 'flex';
    }
}

// -------------------- Analytics Functions --------------------
let charts = {};

function initAnalytics() {
    if (!document.getElementById('ticketTrendChart')) return;
    
    // Ticket Trend Chart
    charts.ticketTrend = new Chart(document.getElementById('ticketTrendChart'), {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Tickets Created',
                data: [23, 28, 35, 42, 38, 25, 20],
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                tension: 0.4
            }, {
                label: 'Resolved by AI',
                data: [18, 22, 28, 34, 30, 20, 16],
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                tension: 0.4
            }]
        },
        options: { responsive: true, maintainAspectRatio: true }
    });
    
    // AI Resolution Rate
    charts.aiResolution = new Chart(document.getElementById('aiResolutionChart'), {
        type: 'doughnut',
        data: {
            labels: ['Resolved by AI', 'Escalated to Human'],
            datasets: [{
                data: [68, 32],
                backgroundColor: ['#4f46e5', '#f59e0b']
            }]
        }
    });
    
    // Response Time Chart
    charts.responseTime = new Chart(document.getElementById('responseTimeChart'), {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Avg Response Time (minutes)',
                data: [3.2, 2.8, 2.4, 2.1],
                backgroundColor: '#4f46e5'
            }]
        }
    });
    
    // Category Chart
    charts.category = new Chart(document.getElementById('categoryChart'), {
        type: 'pie',
        data: {
            labels: ['Account Issues', 'Billing', 'Technical', 'Feature Request', 'Other'],
            datasets: [{
                data: [35, 28, 22, 10, 5],
                backgroundColor: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']
            }]
        }
    });
}

// -------------------- Modal Handlers --------------------
function setupModals() {
    const modal = document.getElementById('ticketModal');
    const newBtn = document.getElementById('newTicketBtn');
    const closeBtns = document.querySelectorAll('.close-modal');
    
    if (newBtn && modal) {
        newBtn.onclick = () => modal.style.display = 'flex';
    }
    
    closeBtns.forEach(btn => {
        btn.onclick = () => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(m => m.style.display = 'none');
        };
    });
}

// -------------------- Event Listeners --------------------
function setupEventListeners() {
    // Ticket filters
    const filters = document.querySelectorAll('.filter-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTickets();
        });
    });
    
    // Ticket form
    const ticketForm = document.getElementById('ticketForm');
    if (ticketForm) {
        ticketForm.addEventListener('submit', createTicket);
    }
    
    // Chat send
    const sendBtn = document.getElementById('sendBtn');
    const chatInput = document.getElementById('chatInput');
    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }
    
    // Knowledge base search
    const kbSearch = document.getElementById('kbSearch');
    if (kbSearch) {
        kbSearch.addEventListener('input', searchArticles);
    }
    
    // Analytics date filters
    const dateBtns = document.querySelectorAll('.date-btn');
    dateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            dateBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Update charts based on date range
        });
    });
}

// -------------------- Initialization --------------------
const ticketSystem = new TicketSystem();
const aiChatbot = new AIChatbot();

document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    updateDashboard();
    renderTickets();
    renderKnowledgeBase();
    initAnalytics();
    setupModals();
    setupEventListeners();
    
    // Auto-close modals on outside click
    window.onclick = (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    };
});

// Expose functions globally for HTML onclick
window.viewTicket = viewTicket;
window.searchKnowledge = searchKnowledge;
window.filterByCategory = filterByCategory;
window.viewArticle = viewArticle;