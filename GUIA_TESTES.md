# 🧪 Guia de Testes - Gerenciador Instagram

## 📋 Testes Automatizados

### Método 1: Teste Visual (Interface Web)
1. Abra o arquivo `teste_automatizado.html` no navegador
2. Clique no botão **"▶ Executar Testes"**
3. Veja os testes sendo executados em tempo real
4. Confira o resumo final com estatísticas

### Método 2: Teste via Console (DevTools)
1. Abra o arquivo `gerenciamentodiario.html` no navegador
2. Pressione **F12** para abrir o DevTools
3. Vá para a aba **Console**
4. Digite: `executarTestesFuncionais()`
5. Veja os resultados detalhados no console

---

## 🎯 Testes Funcionais Incluídos

### ✅ Testes Automatizados (10 testes)

1. **Inicialização do IndexedDB**
   - Verifica se o banco de dados foi criado
   - Valida presença das tabelas 'accounts' e 'dailyStatus'

2. **Adicionar Conta**
   - Testa inserção de nova conta
   - Valida se retorna ID válido

3. **Carregar Contas**
   - Testa carregamento de contas do BD
   - Valida se lista não está vazia

4. **Atualizar Status Diário**
   - Testa marcação de conta como enviada
   - Valida persistência dos dados

5. **Exportar Dados**
   - Testa export em JSON
   - Valida estrutura dos dados

6. **Filtros Disponíveis**
   - Valida presença de 3 filtros (Todas, Pendentes, Concluídas)

7. **Navegação de Abas**
   - Valida presença de 4 abas
   - Testa visibilidade dos elementos

8. **Modal de Contas**
   - Valida presença do modal
   - Testa estado inicial (escondido)

9. **Sistema de Toast**
   - Testa exibição de mensagens
   - Valida notificações

10. **Botão Quick Add**
    - Valida presença do botão
    - Testa funcionalidade rápida

---

## 📝 Testes Manuais Recomendados

### Teste 1: Adicionar Contas Rápido
**Passos:**
1. Clique em "➕ Adicionar Contas Rápido"
2. Digite: `sandratc, mariafd, helena`
3. Confirme no prompt
4. **Esperado:** ✅ 3 contas adicionadas, mensagem de sucesso

### Teste 2: Navegar Entre Abas
**Passos:**
1. Clique em cada aba: Hoje → Calendário → Contas → Backup
2. Verifique transição suave entre conteúdos
3. **Esperado:** ✅ Animações fluidas, conteúdo muda

### Teste 3: Marcar Conta como Enviada
**Passos:**
1. Na aba "Hoje", localize uma conta
2. Clique no checkbox
3. Clique no botão "Enviar"
4. **Esperado:** ✅ Conta marcada, toast de sucesso

### Teste 4: Abrir Modal de Contas
**Passos:**
1. Vá para aba "⚙️ Contas"
2. Clique em "+ Nova Conta"
3. Preencha os campos
4. Clique em "Salvar"
5. **Esperado:** ✅ Modal fecha, conta aparece na grid

### Teste 5: Calendário
**Passos:**
1. Vá para aba "📅 Calendário"
2. Clique em um dia
3. Marque contas no painel lateral
4. **Esperado:** ✅ Painel abre, checkboxes funcionam

### Teste 6: Backup
**Passos:**
1. Vá para aba "💾 Backup"
2. Clique "📥 Exportar Backup"
3. Arquivo JSON baixa para o computador
4. **Esperado:** ✅ Arquivo salvo com nome de data

### Teste 7: Filtros
**Passos:**
1. Aba "Hoje", clique em "Pendentes"
2. Veja se mostra apenas não enviadas
3. Clique em "Concluídas"
4. Veja se mostra apenas enviadas
5. **Esperado:** ✅ Filtros funcionam corretamente

### Teste 8: Busca
**Passos:**
1. Aba "Hoje", use a caixa de busca
2. Digite um nome ou @usuario
3. **Esperado:** ✅ Contas filtradas em tempo real

---

## 🎨 Testes Visuais

### Verificar Layout Moderno
- [ ] Fundo com gradiente escuro
- [ ] Cards com vidro fosco (glassmorphism)
- [ ] Botões com cores vibrantes
- [ ] Efeito glow ao focar em inputs
- [ ] Hover effects suaves em elementos
- [ ] Animações fluidas nas transições

### Verificar Responsividade
- [ ] Testar em celular (simulador do DevTools)
- [ ] Verificar se layout adapta bem
- [ ] Testar toque em botões
- [ ] Verificar abas em mobile

---

## ⚡ Checklist Final

- [ ] App carrega sem erros (console limpo)
- [ ] Todos os 10 testes automatizados passam
- [ ] Contas são adicionadas e persistem
- [ ] Dados salvam no IndexedDB
- [ ] Backup pode ser exportado e importado
- [ ] Interface é responsiva
- [ ] Animações funcionam suavemente
- [ ] Toast/notificações aparecem
- [ ] Modal funciona corretamente
- [ ] Calendário mostra progresso

---

## 🚀 Comandos Úteis (DevTools Console)

```javascript
// Listar todas as contas
accountsManager.accounts

// Limpar banco de dados
indexedDB.deleteDatabase('ManagerDB')

// Ver dados de hoje
db.getDailyStatus(Utils.getToday())

// Adicionar conta via console
db.addAccount({ name: 'Teste', handle: '@teste', category: 'cliente', createdAt: new Date().toISOString() })

// Renderizar UI
await uiManager.renderTodayTab()
await accountsManager.renderAccountsGrid()
await calendar.renderCalendar()

// Executar todos os testes
executarTestesFuncionais()
```

---

## 📊 Resultado Esperado

Ao executar os testes, você deverá ver:

```
✅ Inicialização do IndexedDB
✅ Adicionar Conta
✅ Carregar Contas
✅ Atualizar Status Diário
✅ Exportar Dados
✅ Filtros Disponíveis
✅ Navegação de Abas
✅ Modal de Contas
✅ Sistema de Toast
✅ Botão Quick Add

📊 RESUMO DOS TESTES
==================================================
Total de Testes: 10
✅ Sucessos: 10
❌ Erros: 0
📈 Taxa de Sucesso: 100%
==================================================

🎉 TODOS OS TESTES PASSARAM COM SUCESSO!
```

---

## 🐛 Troubleshooting

### "Erro ao carregar app"
- Verifique console (F12)
- Limpe cache do navegador (Ctrl+Shift+Delete)
- Feche e reabra o arquivo

### "IndexedDB erro"
- Navegador bloqueou Storage?
- Tente em modo anônimo
- Aumente limite de armazenamento

### "Dados não salvam"
- Verifique se IndexedDB está habilitado
- Veja a aba "Application" no DevTools
- Procure "ManagerDB" em IndexedDB

### "Layout quebrado"
- Zoom do navegador em 100%
- Limpe CSS (Ctrl+F5)
- Teste em outro navegador

---

**Status**: ✅ PRONTO PARA PRODUÇÃO

Qualquer dúvida, verifique o console (F12) para mais detalhes!
