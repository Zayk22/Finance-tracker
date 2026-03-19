
class ZayFinance {
    constructor() {
        this.transactions = [];
        this.currentFilter = 'all';
        this.chartAnimationFrame = null;
        
       
        this.init();
    }

    init() {
        
        this.loadFromStorage();
        
       
        this.cacheElements();
        
        
        this.setupEventListeners();
        
        
        this.updateDashboard();
        this.renderTransactions();
        this.updateCategorySummary();
        this.updateChart();
    }

    cacheElements() {
        
        this.form = document.getElementById('transactionForm');
        this.descriptionInput = document.getElementById('description');
        this.categorySelect = document.getElementById('category');
        this.amountInput = document.getElementById('amount');
        
        
        this.totalBalanceEl = document.getElementById('totalBalance');
        this.totalIncomeEl = document.getElementById('totalIncome');
        this.totalExpensesEl = document.getElementById('totalExpenses');
        this.balanceIndicator = document.getElementById('balanceIndicator');
        
       
        this.incomeBar = document.getElementById('incomeBar');
        this.expenseBar = document.getElementById('expenseBar');
        this.incomeChartValue = document.getElementById('incomeChartValue');
        this.expenseChartValue = document.getElementById('expenseChartValue');
        
        
        this.transactionsList = document.getElementById('transactionsList');
        this.categorySummary = document.getElementById('categorySummary');
        
        
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    setupEventListeners() {
        
        this.form.addEventListener('submit', (e) => this.handleAddTransaction(e));
        
        
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleFilter(btn.dataset.filter));
        });
        
        
        this.amountInput.addEventListener('input', () => this.validateAmount());
        
      
        window.addEventListener('storage', (e) => {
            if (e.key === 'zayfinance_transactions') {
                this.loadFromStorage();
                this.updateDashboard();
                this.renderTransactions();
                this.updateCategorySummary();
                this.updateChart();
            }
        });
    }

    handleAddTransaction(e) {
        e.preventDefault();
        
      
        const description = this.descriptionInput.value.trim();
        const category = this.categorySelect.value;
        const amount = parseFloat(this.amountInput.value);
        const type = document.querySelector('input[name="type"]:checked').value;
        
        if (!description || !category || !amount || amount <= 0) {
            this.showNotification('Please fill all fields correctly', 'error');
            this.shakeElement(this.form);
            return;
        }
        
        
        const transaction = {
            id: this.generateId(),
            description,
            category,
            amount,
            type,
            date: new Date().toISOString()
        };
        
        
        this.transactions.push(transaction);
        
        
        this.saveToStorage();
        this.updateDashboard();
        this.renderTransactions();
        this.updateCategorySummary();
        this.updateChart();
        
        
        this.form.reset();
        this.showNotification('Transaction added successfully!', 'success');
        
       
        setTimeout(() => {
            const newTransaction = document.querySelector(`[data-id="${transaction.id}"]`);
            if (newTransaction) {
                newTransaction.style.backgroundColor = 'rgba(255, 215, 0, 0.1)';
                setTimeout(() => {
                    newTransaction.style.backgroundColor = '';
                }, 1000);
            }
        }, 100);
    }

    handleDeleteTransaction(id) {
       
        const transactionEl = document.querySelector(`[data-id="${id}"]`);
        if (transactionEl) {
            transactionEl.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                this.transactions = this.transactions.filter(t => t.id !== id);
                this.saveToStorage();
                this.updateDashboard();
                this.renderTransactions();
                this.updateCategorySummary();
                this.updateChart();
                this.showNotification('Transaction deleted', 'info');
            }, 200);
        } else {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveToStorage();
            this.updateDashboard();
            this.renderTransactions();
            this.updateCategorySummary();
            this.updateChart();
            this.showNotification('Transaction deleted', 'info');
        }
    }

    handleFilter(filter) {
        
        this.filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        this.currentFilter = filter;
        this.renderTransactions();
        
       
        this.transactionsList.style.opacity = '0.5';
        setTimeout(() => {
            this.transactionsList.style.opacity = '1';
        }, 200);
    }

    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    validateAmount() {
        let value = parseFloat(this.amountInput.value);
        if (isNaN(value) || value < 0) {
            this.amountInput.value = '';
        }
    }

    getFilteredTransactions() {
        switch(this.currentFilter) {
            case 'income':
                return this.transactions.filter(t => t.type === 'income');
            case 'expense':
                return this.transactions.filter(t => t.type === 'expense');
            default:
                return this.transactions;
        }
    }

    calculateTotals() {
        const totals = {
            income: 0,
            expenses: 0,
            balance: 0
        };
        
        this.transactions.forEach(t => {
            if (t.type === 'income') {
                totals.income += t.amount;
            } else {
                totals.expenses += t.amount;
            }
        });
        
        totals.balance = totals.income - totals.expenses;
        
        return totals;
    }

    updateDashboard() {
        const totals = this.calculateTotals();
        
        
        this.animateNumber(this.totalIncomeEl, totals.income);
        this.animateNumber(this.totalExpensesEl, totals.expenses);
        this.animateNumber(this.totalBalanceEl, totals.balance);
        
        
        if (totals.balance >= 0) {
            this.balanceIndicator.className = 'balance-indicator positive';
            this.balanceIndicator.innerHTML = `
                <i class="fas fa-arrow-up"></i>
                <span>Positive balance</span>
            `;
        } else {
            this.balanceIndicator.className = 'balance-indicator negative';
            this.balanceIndicator.innerHTML = `
                <i class="fas fa-arrow-down"></i>
                <span>Negative balance</span>
            `;
        }
        
       
        this.updateChart();
    }

    animateNumber(element, targetValue) {
        const currentValue = parseFloat(element.textContent.replace('$', '')) || 0;
        if (currentValue === targetValue) return;
        
        
        element.style.transform = 'scale(1.1)';
        element.style.color = targetValue > currentValue ? 'var(--success)' : 'var(--danger)';
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
            element.style.color = '';
            element.textContent = this.formatCurrency(targetValue);
        }, 150);
    }

    updateChart() {
        const totals = this.calculateTotals();
        const max = Math.max(totals.income, totals.expenses, 1);
        
        const incomePercent = (totals.income / max) * 100;
        const expensePercent = (totals.expenses / max) * 100;
        
        
        this.animateChartBar(this.incomeBar, incomePercent);
        this.animateChartBar(this.expenseBar, expensePercent);
        
        
        this.incomeChartValue.textContent = this.formatCurrency(totals.income);
        this.expenseChartValue.textContent = this.formatCurrency(totals.expenses);
    }

    animateChartBar(element, targetPercent) {
        const currentPercent = parseFloat(element.style.width) || 0;
        const step = (targetPercent - currentPercent) / 30;
        let progress = currentPercent;
        
        if (this.chartAnimationFrame) {
            cancelAnimationFrame(this.chartAnimationFrame);
        }
        
        const animate = () => {
            progress += step;
            if ((step > 0 && progress >= targetPercent) || (step < 0 && progress <= targetPercent)) {
                element.style.width = `${targetPercent}%`;
                return;
            }
            element.style.width = `${progress}%`;
            this.chartAnimationFrame = requestAnimationFrame(animate);
        };
        
        this.chartAnimationFrame = requestAnimationFrame(animate);
    }

    updateCategorySummary() {
        if (this.transactions.length === 0) {
            this.categorySummary.innerHTML = '';
            return;
        }
        
        
        const categories = {};
        this.transactions.forEach(t => {
            if (!categories[t.category]) {
                categories[t.category] = {
                    total: 0,
                    count: 0
                };
            }
            categories[t.category].total += t.amount;
            categories[t.category].count++;
        });
        
       
        const sortedCategories = Object.entries(categories)
            .sort((a, b) => b[1].total - a[1].total)
            .slice(0, 5); 
        
        this.categorySummary.innerHTML = sortedCategories.map(([category, data]) => `
            <div class="category-badge">
                <i class="fas fa-tag"></i>
                <span>${category}</span>
                <span class="category-amount">${this.formatCurrency(data.total)}</span>
            </div>
        `).join('');
    }

    renderTransactions() {
        const filtered = this.getFilteredTransactions();
        
        if (filtered.length === 0) {
            this.renderEmptyState();
            return;
        }
        
        const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        this.transactionsList.innerHTML = sorted.map(t => `
            <div class="transaction-item" data-id="${t.id}">
                <div class="transaction-info">
                    <div class="transaction-description">${this.escapeHtml(t.description)}</div>
                    <div>
                        <span class="transaction-category">
                            <i class="fas fa-tag"></i> ${this.escapeHtml(t.category)}
                        </span>
                        <span class="transaction-date">
                            <i class="fas fa-calendar"></i> ${this.formatDate(t.date)}
                        </span>
                    </div>
                </div>
                <div class="transaction-amount ${t.type}">
                    ${t.type === 'income' ? '+' : '-'} ${this.formatCurrency(t.amount)}
                </div>
                <button class="delete-btn" onclick="zayFinance.handleDeleteTransaction('${t.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    renderEmptyState() {
        let title = 'No Transactions Yet';
        let message = 'Start by adding your first income or expense';
        let icon = 'fa-wallet';
        
        if (this.currentFilter !== 'all' && this.transactions.length > 0) {
            title = `No ${this.currentFilter} Transactions`;
            message = `Try changing the filter or add a new ${this.currentFilter}`;
            icon = 'fa-filter';
        }
        
        this.transactionsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas ${icon}"></i>
                </div>
                <h4>${title}</h4>
                <p>${message}</p>
                <div class="empty-state-decoration">
                    <span class="decoration-dot"></span>
                    <span class="decoration-dot"></span>
                    <span class="decoration-dot"></span>
                </div>
            </div>
        `;
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(value);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    shakeElement(element) {
        element.style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    showNotification(message, type = 'info') {
        
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }
        
      
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle'
        };
        
        notification.innerHTML = `
            <i class="fas ${icons[type]}"></i>
            <span>${message}</span>
        `;
        
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? 'var(--success)' : 
                       type === 'error' ? 'var(--danger)' : 'var(--gold-primary)',
            color: 'var(--black-900)',
            padding: '15px 25px',
            borderRadius: '12px',
            boxShadow: 'var(--card-shadow)',
            zIndex: '9999',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: '600',
            animation: 'slideInRight 0.3s ease',
            cursor: 'default'
        });
        
        document.body.appendChild(notification);
        
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    saveToStorage() {
        localStorage.setItem('zayfinance_transactions', JSON.stringify(this.transactions));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('zayfinance_transactions');
        if (saved) {
            try {
                this.transactions = JSON.parse(saved);
            } catch (e) {
                console.error('Failed to load transactions', e);
                this.transactions = [];
            }
        }
    }
}


const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-100%);
        }
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .notification {
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .notification:hover {
        transform: translateX(-5px) scale(1.02);
    }
`;
document.head.appendChild(style);


const zayFinance = new ZayFinance();