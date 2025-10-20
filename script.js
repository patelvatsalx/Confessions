// Confessions App - Vanilla JavaScript

class ConfessionsApp {
    constructor() {
        this.confessions = this.loadFromLocalStorage();
        this.currentSort = 'newest';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('confessionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitConfession();
        });

        // Character counter
        document.getElementById('confessionText').addEventListener('input', (e) => {
            document.getElementById('charCount').textContent = e.target.value.length;
        });

        // Sort buttons
        document.querySelectorAll('.sort-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentSort = e.target.dataset.sort;
                this.render();
            });
        });
    }

    submitConfession() {
        const textarea = document.getElementById('confessionText');
        const text = textarea.value.trim();

        if (!text) {
            alert('Please write a confession');
            return;
        }

        const confession = {
            id: Date.now(),
            text: text,
            timestamp: new Date().toISOString(),
            likes: 0,
            liked: false,
            avatar: this.getRandomAvatar()
        };

        this.confessions.unshift(confession);
        this.saveToLocalStorage();
        textarea.value = '';
        document.getElementById('charCount').textContent = '0';
        this.render();
    }

    deleteConfession(id) {
        if (confirm('Are you sure you want to delete this confession?')) {
            this.confessions = this.confessions.filter(c => c.id !== id);
            this.saveToLocalStorage();
            this.render();
        }
    }

    toggleLike(id) {
        const confession = this.confessions.find(c => c.id === id);
        if (confession) {
            confession.liked = !confession.liked;
            confession.likes += confession.liked ? 1 : -1;
            this.saveToLocalStorage();
            this.render();
        }
    }

    getSortedConfessions() {
        const sorted = [...this.confessions];

        switch (this.currentSort) {
            case 'oldest':
                return sorted.reverse();
            case 'popular':
                return sorted.sort((a, b) => b.likes - a.likes);
            case 'newest':
            default:
                return sorted;
        }
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    getRandomAvatar() {
        const avatars = ['😊', '🙂', '😌', '🤐', '😔', '😌', '🤔', '😐', '😶', '🙃'];
        return avatars[Math.floor(Math.random() * avatars.length)];
    }

    render() {
        this.updateStats();
        this.renderConfessions();
    }

    updateStats() {
        document.getElementById('totalConfessions').textContent = this.confessions.length;
    }

    renderConfessions() {
        const feed = document.getElementById('confessionsFeed');
        const sorted = this.getSortedConfessions();

        if (sorted.length === 0) {
            feed.innerHTML = '<div class="empty-state"><p>No confessions yet. Be the first to share!</p></div>';
            return;
        }

        feed.innerHTML = sorted.map(confession => `
            <div class="confession-card">
                <div class="confession-header">
                    <div style="display: flex; align-items: flex-start; flex: 1;">
                        <div class="confession-avatar">${confession.avatar}</div>
                        <div class="confession-meta">
                            <div class="confession-user">Anonymous</div>
                            <div class="confession-time">${this.formatTime(confession.timestamp)}</div>
                        </div>
                    </div>
                    <button class="confession-delete" onclick="app.deleteConfession(${confession.id})" title="Delete">×</button>
                </div>
                <div class="confession-content">${this.escapeHtml(confession.text)}</div>
                <div class="confession-footer">
                    <button class="btn-like ${confession.liked ? 'liked' : ''}" onclick="app.toggleLike(${confession.id})">
                        ❤️ ${confession.likes}
                    </button>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToLocalStorage() {
        localStorage.setItem('confessions', JSON.stringify(this.confessions));
    }

    loadFromLocalStorage() {
        const stored = localStorage.getItem('confessions');
        return stored ? JSON.parse(stored) : [];
    }
}

// Initialize the app
const app = new ConfessionsApp();
