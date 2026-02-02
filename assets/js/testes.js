// ============ TESTE FUNCIONAL ============

const TestRunner = {
    resultados: [],
    
    async executarTodosTestes() {
        console.log('🧪 INICIANDO TESTES FUNCIONAIS...\n');
        
        const testes = [
            () => this.testeInitDB(),
            () => this.testeAdicionarConta(),
            () => this.testeCarregarContas(),
            () => this.testeAtualizarStatus(),
            () => this.testeExportarDados(),
            () => this.testeFiltros(),
            () => this.testeNavegacaoAbas(),
            () => this.testeModal(),
            () => this.testeToast(),
            () => this.testeQuickAdd()
        ];

        for (const teste of testes) {
            await teste();
        }

        this.exibirResumo();
    },

    async testeInitDB() {
        try {
            await db.init();
            const accounts = await db.getAllAccounts();
            this.adicionarResultado('✓ Inicialização do IndexedDB', accounts.length >= 0, 'DB inicializado com sucesso');
        } catch (e) {
            this.adicionarResultado('✗ Inicialização do IndexedDB', false, e.message);
        }
    },

    async testeAdicionarConta() {
        try {
            const id = await db.addAccount({
                name: 'Teste SDT',
                handle: '@testeSDT',
                category: 'cliente',
                profileUrl: 'https://instagram.com',
                notes: 'Conta de teste',
                createdAt: new Date().toISOString()
            });
            this.adicionarResultado('✓ Adicionar Conta', id > 0, `Conta criada com ID: ${id}`);
        } catch (e) {
            this.adicionarResultado('✗ Adicionar Conta', false, e.message);
        }
    },

    async testeCarregarContas() {
        try {
            await accountsManager.loadAccounts();
            const contas = accountsManager.accounts;
            const sucesso = Array.isArray(contas) && contas.length > 0;
            this.adicionarResultado('✓ Carregar Contas', sucesso, `${contas.length} contas carregadas`);
        } catch (e) {
            this.adicionarResultado('✗ Carregar Contas', false, e.message);
        }
    },

    async testeAtualizarStatus() {
        try {
            const hoje = Utils.getToday();
            const contas = accountsManager.accounts;
            if (contas.length === 0) {
                this.adicionarResultado('⚠ Atualizar Status', false, 'Nenhuma conta para testar');
                return;
            }
            await db.setDailyStatus(hoje, contas[0].id, true);
            const status = await db.getDailyStatus(hoje);
            const sucesso = status.some(s => s.posted === true);
            this.adicionarResultado('✓ Atualizar Status', sucesso, 'Status atualizado para "enviado"');
        } catch (e) {
            this.adicionarResultado('✗ Atualizar Status', false, e.message);
        }
    },

    async testeExportarDados() {
        try {
            const data = await db.exportData();
            const sucesso = data && data.accounts && data.dailyStatus && data.exportedAt;
            this.adicionarResultado('✓ Exportar Dados', sucesso, 'Backup exportado com sucesso');
        } catch (e) {
            this.adicionarResultado('✗ Exportar Dados', false, e.message);
        }
    },

    testeFiltros() {
        try {
            const filtros = document.querySelectorAll('[data-filter]');
            const sucesso = filtros.length === 3;
            this.adicionarResultado('✓ Filtros Disponíveis', sucesso, `${filtros.length} filtros encontrados`);
        } catch (e) {
            this.adicionarResultado('✗ Filtros', false, e.message);
        }
    },

    testeNavegacaoAbas() {
        try {
            const abas = document.querySelectorAll('[data-tab]');
            const sucesso = abas.length === 4;
            this.adicionarResultado('✓ Navegação de Abas', sucesso, `${abas.length} abas encontradas`);
        } catch (e) {
            this.adicionarResultado('✗ Navegação de Abas', false, e.message);
        }
    },

    testeModal() {
        try {
            const modal = document.getElementById('accountModal');
            const form = document.getElementById('accountForm');
            const botao = document.getElementById('newAccountBtn');
            const sucesso = modal && form && botao && modal.classList.contains('hidden');
            this.adicionarResultado('✓ Modal de Contas', sucesso, 'Modal inicializado corretamente');
        } catch (e) {
            this.adicionarResultado('✗ Modal', false, e.message);
        }
    },

    testeToast() {
        try {
            const toast = document.getElementById('toast');
            const sucesso = toast && toast.classList.contains('hidden');
            Utils.showToast('🧪 Teste de Toast', 'success');
            this.adicionarResultado('✓ Sistema de Toast', sucesso, 'Toast funcionando');
        } catch (e) {
            this.adicionarResultado('✗ Toast', false, e.message);
        }
    },

    testeQuickAdd() {
        try {
            const btn = document.getElementById('quickAddBtn');
            const sucesso = btn !== null;
            this.adicionarResultado('✓ Botão Quick Add', sucesso, 'Botão disponível para adicionar contas rápido');
        } catch (e) {
            this.adicionarResultado('✗ Quick Add', false, e.message);
        }
    },

    adicionarResultado(teste, sucesso, mensagem) {
        this.resultados.push({ teste, sucesso, mensagem });
        const emoji = sucesso ? '✅' : '❌';
        console.log(`${emoji} ${teste}`);
        console.log(`   └─ ${mensagem}\n`);
    },

    exibirResumo() {
        const total = this.resultados.length;
        const sucessos = this.resultados.filter(r => r.sucesso).length;
        const erros = this.resultados.filter(r => !r.sucesso).length;
        const percentual = ((sucessos / total) * 100).toFixed(1);

        console.log('\n' + '='.repeat(50));
        console.log('📊 RESUMO DOS TESTES');
        console.log('='.repeat(50));
        console.log(`Total de Testes: ${total}`);
        console.log(`✅ Sucessos: ${sucessos}`);
        console.log(`❌ Erros: ${erros}`);
        console.log(`📈 Taxa de Sucesso: ${percentual}%`);
        console.log('='.repeat(50) + '\n');

        if (sucessos === total) {
            console.log('🎉 TODOS OS TESTES PASSARAM COM SUCESSO!');
        } else {
            console.log(`⚠️  ${erros} teste(s) falharam. Verifique acima.`);
        }
    }
};

// Função auxiliar para executar testes
async function executarTestesFuncionais() {
    await TestRunner.executarTodosTestes();
}

// Log inicial
console.log('%c🧪 Sistema de Testes Carregado', 'color: #00d4ff; font-size: 16px; font-weight: bold;');
console.log('%cDigite: executarTestesFuncionais()', 'color: #10b981; font-size: 14px;');
