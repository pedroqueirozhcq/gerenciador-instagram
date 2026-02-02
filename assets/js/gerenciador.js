// ============ DATABASE ============
class DB {
    constructor() {
        this.dbName = 'ManagerDB';
        this.version = 1;
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                this.initializeDefaultAccounts().then(resolve).catch(reject);
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('accounts')) {
                    const accountStore = db.createObjectStore('accounts', { keyPath: 'id', autoIncrement: true });
                    accountStore.createIndex('name', 'name', { unique: false });
                    accountStore.createIndex('handle', 'handle', { unique: false });
                }
                if (!db.objectStoreNames.contains('dailyStatus')) {
                    const statusStore = db.createObjectStore('dailyStatus', { keyPath: 'id', autoIncrement: true });
                    statusStore.createIndex('dateISO', 'dateISO', { unique: false });
                    statusStore.createIndex('accountId', 'accountId', { unique: false });
                    statusStore.createIndex('dateAccount', ['dateISO', 'accountId'], { unique: true });
                }
            };
        });
    }

    async initializeDefaultAccounts() {
        const accounts = await this.getAllAccounts();
        const defaultHandles = [
            '@lizandraalmeida__',
            '@mariafernandafulla',
            '@sandrateresacristina',
            '@helenarochabr1',
            '@amandaloyolabrito'
        ];

        for (const handle of defaultHandles) {
            const exists = accounts.some(a => a.handle === handle);
            if (!exists) {
                await this.addAccount({ name: handle, handle: handle, category: 'cliente', createdAt: new Date().toISOString() });
            }
        }
    }

    async addAccount(account) {
        const tx = this.db.transaction(['accounts'], 'readwrite');
        const store = tx.objectStore('accounts');
        return new Promise((resolve, reject) => {
            const request = store.add(account);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async updateAccount(id, account) {
        const tx = this.db.transaction(['accounts'], 'readwrite');
        const store = tx.objectStore('accounts');
        account.id = id;
        return new Promise((resolve, reject) => {
            const request = store.put(account);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteAccount(id) {
        const tx = this.db.transaction(['accounts'], 'readwrite');
        const store = tx.objectStore('accounts');
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async getAllAccounts() {
        const tx = this.db.transaction(['accounts'], 'readonly');
        const store = tx.objectStore('accounts');
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async setDailyStatus(dateISO, accountId, posted) {
        const tx = this.db.transaction(['dailyStatus'], 'readwrite');
        const store = tx.objectStore('dailyStatus');
        const index = store.index('dateAccount');
        return new Promise((resolve, reject) => {
            const getRequest = index.get([dateISO, accountId]);
            getRequest.onsuccess = () => {
                const existing = getRequest.result;
                const record = { dateISO, accountId, posted, updatedAt: new Date().toISOString(), ...(existing && { id: existing.id }) };
                const putRequest = existing ? store.put(record) : store.add(record);
                putRequest.onsuccess = () => resolve();
                putRequest.onerror = () => reject(putRequest.error);
            };
            getRequest.onerror = () => reject(getRequest.error);
        });
    }

    async getDailyStatus(dateISO) {
        const tx = this.db.transaction(['dailyStatus'], 'readonly');
        const store = tx.objectStore('dailyStatus');
        const index = store.index('dateISO');
        return new Promise((resolve, reject) => {
            const request = index.getAll(dateISO);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async exportData() {
        const accounts = await this.getAllAccounts();
        const tx = this.db.transaction(['dailyStatus'], 'readonly');
        return new Promise((resolve, reject) => {
            const request = tx.objectStore('dailyStatus').getAll();
            request.onsuccess = () => resolve({ accounts, dailyStatus: request.result, exportedAt: new Date().toISOString() });
            request.onerror = () => reject(request.error);
        });
    }

    async importData(data) {
        const tx = this.db.transaction(['accounts', 'dailyStatus'], 'readwrite');
        tx.objectStore('accounts').clear();
        tx.objectStore('dailyStatus').clear();
        for (const account of data.accounts) {
            delete account.id;
            tx.objectStore('accounts').add(account);
        }
        for (const status of data.dailyStatus) {
            delete status.id;
            tx.objectStore('dailyStatus').add(status);
        }
        return new Promise((resolve, reject) => {
            tx.onsuccess = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }
}

const db = new DB();

// ============ UTILS ============
class Utils {
    static formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    static formatDateISO(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    static getToday() {
        return this.formatDateISO(new Date());
    }

    static getTodayFormatted() {
        return this.formatDate(new Date());
    }

    static showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 3000);
    }

    static getMonthYear(date) {
        const month = date.toLocaleString('pt-BR', { month: 'long' });
        const year = date.getFullYear();
        return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
    }

    static getDaysInMonth(date) {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    }

    static getFirstDayOfMonth(date) {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    }

    static debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }
}

// ============ CALENDAR ============
class Calendar {
    constructor() {
        this.currentDate = new Date();
        this.allAccounts = [];
        this.dailyStatus = {};
    }

    async init() {
        this.allAccounts = await db.getAllAccounts();
        document.getElementById('prevMonth').addEventListener('click', () => this.previousMonth());
        document.getElementById('nextMonth').addEventListener('click', () => this.nextMonth());
        document.getElementById('closePanelBtn').addEventListener('click', () => this.closePanel());
        await this.renderCalendar();
    }

    async renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        document.getElementById('monthYear').textContent = Utils.getMonthYear(this.currentDate);

        // Carregar TODOS os dados do mês
        const daysInMonth = Utils.getDaysInMonth(this.currentDate);
        this.dailyStatus = {};
        for (let day = 1; day <= daysInMonth; day++) {
            const dateISO = Utils.formatDateISO(new Date(year, month, day));
            const status = await db.getDailyStatus(dateISO);
            this.dailyStatus[dateISO] = status;
        }

        const firstDay = Utils.getFirstDayOfMonth(this.currentDate);
        const daysInPrevMonth = Utils.getDaysInMonth(new Date(year, month - 1));

        const grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';

        ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'].forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });

        for (let i = firstDay - 1; i >= 0; i--) {
            grid.appendChild(this.createDayElement(daysInPrevMonth - i, true, new Date(year, month - 1, daysInPrevMonth - i)));
        }

        for (let day = 1; day <= daysInMonth; day++) {
            grid.appendChild(this.createDayElement(day, false, new Date(year, month, day)));
        }

        const remainingDays = 42 - (firstDay + daysInMonth);
        for (let day = 1; day <= remainingDays; day++) {
            grid.appendChild(this.createDayElement(day, true, new Date(year, month + 1, day)));
        }
    }

    createDayElement(day, isOtherMonth, date) {
        const dateISO = Utils.formatDateISO(date);
        const isToday = dateISO === Utils.getToday();
        const dayEl = document.createElement('div');
        dayEl.className = `calendar-day ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`;

        if (!isOtherMonth) dayEl.addEventListener('click', () => this.selectDay(dateISO, date));

        const status = this.dailyStatus[dateISO] || [];
        const completed = status.filter(s => s.posted).length;
        const total = this.allAccounts.length;

        dayEl.innerHTML = `
            <div class="day-number">${day}</div>
            ${!isOtherMonth && total > 0 ? `<div class="day-progress">${completed}/${total}</div><div class="day-bar"><div class="day-bar-fill" style="width: ${(completed / total * 100)}%"></div></div>` : ''}
        `;
        return dayEl;
    }

    async selectDay(dateISO, date) {
        const status = await db.getDailyStatus(dateISO);
        const statusMap = {};
        status.forEach(s => statusMap[s.accountId] = s.posted);

        document.getElementById('panelDate').textContent = Utils.formatDate(date);
        const panelContent = document.getElementById('panelContent');
        panelContent.innerHTML = '';

        for (const account of this.allAccounts) {
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = statusMap[account.id] || false;

            const info = document.createElement('div');
            info.className = 'panel-account-info';
            info.innerHTML = `<div class="panel-account-name">${account.name}${checkbox.checked ? ' <span class="status-badge">ENVIADO</span>' : ''}</div><div class="panel-account-handle">${account.handle}</div>`;

            // Botão Enviar no painel do dia
            const sendBtn = document.createElement('button');
            sendBtn.className = 'btn-send';
            sendBtn.textContent = checkbox.checked ? 'Enviado' : 'Enviar';
            sendBtn.style.display = checkbox.checked ? 'inline-flex' : 'none';
            sendBtn.disabled = checkbox.checked;
            sendBtn.addEventListener('click', async () => {
                await db.setDailyStatus(dateISO, account.id, true);
                sendBtn.textContent = 'Salvo';
                sendBtn.disabled = true;
                info.innerHTML = `<div class="panel-account-name">${account.name} <span class="status-badge">ENVIADO</span></div><div class="panel-account-handle">${account.handle}</div>`;
                Utils.showToast(`${account.handle} — SALVO`, 'success');
                await this.refreshUI();
            });

            checkbox.addEventListener('change', async () => {
                if (checkbox.checked) {
                    sendBtn.style.display = 'inline-flex';
                    sendBtn.disabled = false;
                    sendBtn.textContent = 'Enviar';
                } else {
                    sendBtn.style.display = 'none';
                    await db.setDailyStatus(dateISO, account.id, false);
                    info.innerHTML = `<div class="panel-account-name">${account.name}</div><div class="panel-account-handle">${account.handle}</div>`;
                    Utils.showToast(`${account.handle} — SALVO NO CALENDÁRIO`, 'success');
                }
                await this.refreshUI();
            });

            const item = document.createElement('div');
            item.className = 'panel-account-item';
            item.appendChild(checkbox);
            item.appendChild(info);
            item.appendChild(sendBtn);
            panelContent.appendChild(item);
        }

        document.getElementById('dayPanel').classList.remove('hidden');
    }

    closePanel() {
        document.getElementById('dayPanel').classList.add('hidden');
    }

    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }

    async refreshUI() {
        // Recarregar dados de TODOS os dias do mês atual
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const daysInMonth = Utils.getDaysInMonth(this.currentDate);
        
        this.dailyStatus = {};
        for (let day = 1; day <= daysInMonth; day++) {
            const dateISO = Utils.formatDateISO(new Date(year, month, day));
            const status = await db.getDailyStatus(dateISO);
            this.dailyStatus[dateISO] = status;
        }
        
        await this.renderCalendar();
        uiManager.updateCounter();
    }
}

const calendar = new Calendar();

// ============ ACCOUNTS ============
class Accounts {
    constructor() {
        this.accounts = [];
        this.editingId = null;
    }

    async init() {
        await this.loadAccounts();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('newAccountBtn').addEventListener('click', () => this.openModal());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('accountForm').addEventListener('submit', (e) => this.handleFormSubmit(e));
        document.getElementById('accountModal').addEventListener('click', (e) => {
            if (e.target.id === 'accountModal') this.closeModal();
        });
    }

    async loadAccounts() {
        this.accounts = await db.getAllAccounts();
    }

    openModal(accountId = null) {
        const modal = document.getElementById('accountModal');
        const form = document.getElementById('accountForm');
        form.reset();
        this.editingId = accountId;

        if (accountId) {
            const account = this.accounts.find(a => a.id === accountId);
            if (account) {
                document.getElementById('accountName').value = account.name || '';
                document.getElementById('accountHandle').value = account.handle || '';
                document.getElementById('accountEmail').value = account.email || '';
                document.getElementById('accountPasswordLocation').value = account.passwordLocation || '';
            }
        }

        modal.classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('accountModal').classList.add('hidden');
        this.editingId = null;
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const account = {
            name: document.getElementById('accountName').value,
            handle: document.getElementById('accountHandle').value,
            email: document.getElementById('accountEmail').value,
            passwordLocation: document.getElementById('accountPasswordLocation').value,
            createdAt: new Date().toISOString()
        };

        try {
            if (this.editingId) {
                await db.updateAccount(this.editingId, account);
                Utils.showToast('Conta atualizada!', 'success');
            } else {
                await db.addAccount(account);
                Utils.showToast('Conta adicionada!', 'success');
            }
            
            await this.loadAccounts();
            this.closeModal();
            await this.renderAccountsGrid();
            await uiManager.renderTodayTab();
            await calendar.refreshUI();
        } catch (error) {
            Utils.showToast('Erro ao salvar conta', 'error');
            console.error('Erro:', error);
        }
    }

    async renderAccountsGrid() {
        const grid = document.getElementById('accountsGrid');
        grid.innerHTML = '';

        if (this.accounts.length === 0) {
            grid.innerHTML = '<div class="empty-state">Nenhuma conta cadastrada. Clique em "+ Nova Conta" para adicionar.</div>';
            return;
        }

        for (const account of this.accounts) {
            const card = document.createElement('div');
            card.className = 'account-card';
            card.innerHTML = `
                <div class="account-card-header">${account.handle}</div>
                <div style="font-size: 13px; color: #8b95a5; margin-bottom: 12px;">
                    <div style="margin-bottom: 8px;">
                        <strong>Email:</strong><br>
                        ${account.email || 'Não informado'}
                    </div>
                    <div>
                        <strong>Senha:</strong><br>
                        ${account.passwordLocation || 'Não informada'}
                    </div>
                </div>
                <div class="account-card-actions">
                    <button onclick="accountsManager.openModal(${account.id})" style="flex: 1;">✏️ Editar</button>
                    <button onclick="accountsManager.deleteAccountHandler(${account.id})" style="flex: 1; background: #fee; color: #c33;">🗑️ Deletar</button>
                </div>
            `;
            grid.appendChild(card);
        }
    }

    async deleteAccountHandler(accountId) {
        if (confirm('Tem certeza que deseja deletar esta conta?')) {
            try {
                await db.deleteAccount(accountId);
                await this.loadAccounts();
                await this.renderAccountsGrid();
                await uiManager.renderTodayTab();
                await calendar.refreshUI();
                Utils.showToast('Conta deletada!', 'success');
            } catch (error) {
                Utils.showToast('Erro ao deletar conta', 'error');
                console.error('Erro:', error);
            }
        }
    }
}

const accountsManager = new Accounts();

// ============ UI MANAGER ============
class UIManager {
    constructor() {
        this.currentFilter = 'all';
        this.currentDateISO = Utils.getToday();
    }

    async init() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
        document.getElementById('searchInput').addEventListener('input', Utils.debounce(() => this.renderTodayTab(), 300));
        const sendBtn = document.getElementById('sendSelectedBtn');
        if (sendBtn) sendBtn.addEventListener('click', () => this.sendSelected());
        document.getElementById('quickAddBtn').addEventListener('click', () => this.quickAddAccounts());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportBackup());
        document.getElementById('importBtn').addEventListener('click', () => this.importBackup());
        await this.renderTodayTab();
        await accountsManager.renderAccountsGrid();
        this.updateDateDisplay();
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(tabName).classList.add('active');
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Se clicar no calendário, recarregar dados
        if (tabName === 'calendar') {
            calendar.renderCalendar();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.renderTodayTab();
    }

    async renderTodayTab() {
        const accounts = accountsManager.accounts;
        const status = await db.getDailyStatus(this.currentDateISO);
        const statusMap = {};
        status.forEach(s => statusMap[s.accountId] = s.posted);

        let filtered = accounts;
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        if (searchTerm) {
            filtered = accounts.filter(a => a.name.toLowerCase().includes(searchTerm) || a.handle.toLowerCase().includes(searchTerm));
        }
        if (this.currentFilter === 'pending') {
            filtered = filtered.filter(a => !statusMap[a.id]);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(a => statusMap[a.id]);
        }

        const all = accounts.length;
        const pending = accounts.filter(a => !statusMap[a.id]).length;
        const completed = accounts.filter(a => statusMap[a.id]).length;

        document.querySelector('[data-filter="all"]').textContent = `Todas (${all})`;
        document.querySelector('[data-filter="pending"]').textContent = `Pendentes (${pending})`;
        document.querySelector('[data-filter="completed"]').textContent = `Concluídas (${completed})`;

        const list = document.getElementById('accountsList');
        list.innerHTML = '';

        if (filtered.length === 0) {
            list.innerHTML = '<div class="empty-state">Nenhuma conta para exibir.</div>';
            return;
        }

        filtered.forEach(account => {
            const isPosted = statusMap[account.id] || false;
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = isPosted;
            checkbox.dataset.accountId = account.id;

            const info = document.createElement('div');
            info.className = 'account-info';
            info.innerHTML = `<div class="account-name">${account.name}${isPosted ? ' <span class="status-badge">ENVIADO</span>' : ''}</div><div class="account-handle">${account.handle}</div>`;

            const actions = document.createElement('div');
            actions.className = 'account-actions';
            if (account.profileUrl) {
                const linkBtn = document.createElement('button');
                linkBtn.className = 'icon-btn';
                linkBtn.textContent = '🔗';
                linkBtn.onclick = () => window.open(account.profileUrl, '_blank');
                actions.appendChild(linkBtn);
            }

            // Botão Enviar (aparece quando selecionado)
            const sendBtn = document.createElement('button');
            sendBtn.className = 'btn-send';
            sendBtn.textContent = isPosted ? 'Enviado' : 'Enviar';
            sendBtn.style.display = isPosted ? 'inline-flex' : 'none';
            sendBtn.disabled = isPosted;
            sendBtn.addEventListener('click', async () => {
                await db.setDailyStatus(this.currentDateISO, account.id, true);
                sendBtn.textContent = 'Salvo';
                sendBtn.disabled = true;
                const nameEl = info.querySelector('.account-name');
                if (nameEl) nameEl.innerHTML = `${account.name} <span class="status-badge">ENVIADO</span>`;
                Utils.showToast(`${account.handle} — SALVO`, 'success');
                await this.renderTodayTab();
                await calendar.refreshUI();
            });
            actions.appendChild(sendBtn);

            // checkbox controla exibição do botão Enviar
            checkbox.addEventListener('change', async () => {
                // Atualizar visibilidade do botão Enviar selecionados
                this.updateSendSelectedVisibility();
                // mostrar/ocultar sendBtn individual (já existente)
                if (checkbox.checked) {
                    sendBtn.style.display = 'inline-flex';
                    sendBtn.disabled = false;
                    sendBtn.textContent = 'Enviar';
                } else {
                    // ao desmarcar, esconder botão individual
                    sendBtn.style.display = 'none';
                    await db.setDailyStatus(this.currentDateISO, account.id, false);
                    info.innerHTML = `<div class="account-name">${account.name}</div><div class="account-handle">${account.handle}</div>`;
                    Utils.showToast(`${account.handle} — SALVO NO CALENDÁRIO`, 'success');
                    await calendar.refreshUI();
                    await this.renderTodayTab();
                }
            });

            const item = document.createElement('div');
            item.className = 'account-item';
            item.appendChild(checkbox);
            item.appendChild(info);
            item.appendChild(actions);
            list.appendChild(item);
        });

        this.updateCounter();
        // Atualiza visibilidade do botão "Enviar selecionados" após renderizar
        this.updateSendSelectedVisibility();
    }

    updateCounter() {
        const completed = document.querySelectorAll('#accountsList input[type="checkbox"]:checked').length;
        const total = accountsManager.accounts.length;
        document.getElementById('counter').textContent = `${completed} / ${total}`;
    }

    updateDateDisplay() {
        document.getElementById('dateDisplay').textContent = `Hoje: ${Utils.getTodayFormatted()}`;
    }

    updateSendSelectedVisibility() {
        const anyChecked = document.querySelectorAll('#accountsList input[type="checkbox"]:checked').length > 0;
        const sendAllBtn = document.getElementById('sendSelectedBtn');
        if (!sendAllBtn) return;
        sendAllBtn.style.display = anyChecked ? 'inline-flex' : 'none';
    }

    async sendSelected() {
        const today = this.currentDateISO;
        const checkboxes = document.querySelectorAll('#accountsList input[type="checkbox"]');
        const checkedIds = new Set();
        checkboxes.forEach(cb => { if (cb.checked) checkedIds.add(parseInt(cb.dataset.accountId)); });

        // Salvar explicitamente status para todas as contas
        for (const acc of accountsManager.accounts) {
            const posted = checkedIds.has(acc.id);
            await db.setDailyStatus(today, acc.id, posted);
        }

        Utils.showToast('Dia salvo', 'success');
        await this.renderTodayTab();
        await calendar.refreshUI();
    }

    updateSendSelectedVisibility() {
        const anyChecked = document.querySelectorAll('#accountsList input[type="checkbox"]:checked').length > 0;
        const sendAllBtn = document.getElementById('sendSelectedBtn');
        if (!sendAllBtn) return;
        sendAllBtn.style.display = anyChecked ? 'inline-flex' : 'none';
    }

    async sendSelected() {
        const today = this.currentDateISO;
        const checkboxes = document.querySelectorAll('#accountsList input[type="checkbox"]');
        const checkedIds = new Set();
        checkboxes.forEach(cb => { if (cb.checked) checkedIds.add(parseInt(cb.dataset.accountId)); });

        // Salvar explicitamente status para todas as contas
        for (const acc of accountsManager.accounts) {
            const posted = checkedIds.has(acc.id);
            await db.setDailyStatus(today, acc.id, posted);
        }

        Utils.showToast('Dia salvo', 'success');
        await this.renderTodayTab();
        await calendar.refreshUI();
    }

    async quickAddAccounts() {
        const nomes = prompt('Digite os nomes das contas (separados por vírgula):\n\nExemplo: sandrateresacristina, conta2, conta3');
        
        if (!nomes) return;
        
        const listaNomes = nomes.split(',').map(n => n.trim()).filter(n => n);
        let adicionadas = 0;
        
        for (const nome of listaNomes) {
            try {
                await db.addAccount({
                    name: nome,
                    handle: '@' + nome,
                    category: 'cliente',
                    createdAt: new Date().toISOString()
                });
                adicionadas++;
            } catch (error) {
                console.error(`Erro ao adicionar ${nome}:`, error);
            }
        }
        
        // Recarregar dados
        await accountsManager.loadAccounts();
        await this.renderTodayTab();
        await accountsManager.renderAccountsGrid();
        await calendar.refreshUI();
        
        Utils.showToast(`✅ ${adicionadas} conta(s) adicionada(s)!`, 'success');
    }

    async exportBackup() {
        try {
            const data = await db.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            URL.revokeObjectURL(url);
            Utils.showToast('Backup exportado!', 'success');
        } catch (error) {
            Utils.showToast('Erro ao exportar', 'error');
        }
    }

    importBackup() {
        const importFile = document.getElementById('importFile');
        importFile.value = ''; // Limpar valor anterior
        importFile.click();
        
        // Remover listener anterior se existir
        const newImportFile = importFile.cloneNode(true);
        importFile.parentNode.replaceChild(newImportFile, importFile);
        
        newImportFile.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const data = JSON.parse(await file.text());
                await db.importData(data);
                await accountsManager.loadAccounts();
                calendar.allAccounts = accountsManager.accounts;
                await calendar.renderCalendar();
                await uiManager.renderTodayTab();
                Utils.showToast('Backup importado!', 'success');
            } catch (error) {
                Utils.showToast('Erro ao importar', 'error');
            }
        }, { once: true });
    }
}

const uiManager = new UIManager();

// ============ APP INIT ============
async function initApp() {
    try {
        await db.init();
        console.log('✓ IndexedDB inicializado');
        await accountsManager.init();
        console.log('✓ Contas carregadas');
        calendar.allAccounts = accountsManager.accounts;
        await calendar.init();
        console.log('✓ Calendário inicializado');
        await uiManager.init();
        console.log('✓ Interface carregada');
    } catch (error) {
        console.error('Erro:', error);
        document.body.innerHTML = '<div style="text-align:center;padding:50px;color:red"><h2>Erro ao carregar</h2><p>' + error.message + '</p></div>';
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}