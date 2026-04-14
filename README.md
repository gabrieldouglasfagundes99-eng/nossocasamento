# 💍 Nosso Casamento — Planejador Completo

App web responsivo para planejamento completo de casamento, otimizado para iPhone e compartilhável entre noivos.

---

## ✅ Funcionalidades Implementadas

### 🏠 Dashboard (Início)
- Countdown em tempo real (dias, horas, minutos, segundos)
- Foto de capa personalizável com degradê temático
- Cards de resumo rápido: total de convidados, confirmados, contratados, tarefas
- Resumo do orçamento com barra de progresso
- Lista de próximas tarefas pendentes
- Acesso rápido a todas as seções

### 👥 Lista de Convidados
- Agrupamento automático por família/grupo
- Contador por família (total + confirmados)
- Filtros: Todos, Noivo, Noiva, ✅ Confirmados, ⏳ Pendentes, ❌ Recusados
- Busca por nome ou família
- Tipos: adulto, criança, bebê
- RSVP visual (confirmado/pendente/recusado)
- Dados: nome, família, lado (noivo/noiva/ambos), telefone, e-mail, foto, observações
- Edição e exclusão completa
- Autocomplete de famílias já cadastradas

### 🏪 Fornecedores
- Categorias: Buffet, Decoração, Fotografia, Filmagem, Música/DJ, Bolo, Convites, Vestido/Traje, Flores, Local/Salão, Transporte, Maquiagem/Cabelo, Lua de mel, Outros
- Status: Pesquisando, Orçamento Solicitado, Contratado, Pago, Cancelado
- Valores: Planejado, Contratado, Pago e Restante (calculado automaticamente)
- Filtros por status
- Logo/foto do fornecedor com fallback emoji
- Contato completo: nome, telefone, e-mail, site

### 💰 Orçamento
- Cards hero: Total Planejado, Contratado, Pago, Saldo Restante
- Gráfico de barras por categoria
- Detalhamento completo por fornecedor
- Cálculo automático em tempo real

### 📋 Tarefas
- Barra de progresso (X de Y tarefas)
- Filtros: Todas, Pendentes, Concluídas, Noivo, Noiva, Alta prioridade
- Check/uncheck direto na lista
- Prioridade visual: 🔴 Alta, 🟡 Média, 🟢 Baixa
- Data limite com alerta visual de atraso
- Responsável: Noivo, Noiva ou Ambos
- 15 tarefas sugeridas pré-cadastradas

### ⚙️ Configurações
- Nome do casal
- Data e hora do casamento
- Local do casamento
- Orçamento total
- Foto de capa (URL)
- Observações gerais

### 📱 Experiência Mobile
- Splash screen animada
- Bottom navigation com 5 abas
- Modais em sheet estilo iPhone
- Suporte a safe-area (notch/Dynamic Island)
- Funciona como PWA (Add to Home Screen)
- Botão de compartilhar (Web Share API)

---

## 📁 Estrutura de Arquivos

```
index.html           # App principal (SPA)
css/style.css        # Estilos responsivos mobile-first
js/app.js            # Lógica completa da aplicação
README.md            # Esta documentação
```

---

## 🗄️ Tabelas / Banco de Dados

| Tabela | Descrição |
|---|---|
| `wedding_config` | Config do casal (data, local, orçamento, capa) |
| `guests` | Lista de convidados com família, RSVP, tipo |
| `vendors` | Fornecedores com valores e status |
| `tasks` | Tarefas com prioridade, data limite, responsável |

### API Endpoints
- `GET tables/guests?limit=500` — listar convidados
- `POST tables/guests` — adicionar convidado
- `PUT tables/guests/{id}` — editar convidado
- `DELETE tables/guests/{id}` — remover convidado
- *(idem para vendors, tasks, wedding_config)*

---

## 🚀 Como Usar

1. Acesse o app no iPhone
2. Toque em "Adicionar à Tela de Início" no Safari para instalar como app
3. Configure na engrenagem ⚙️: nome do casal, data do casamento, local
4. Adicione convidados por família em 👥
5. Cadastre fornecedores com valores em 🏪
6. Acompanhe o orçamento em 💰
7. Gerencie as tarefas em 📋
8. Compartilhe o link com sua noiva!

---

## 🔮 Próximos Passos Sugeridos

- [ ] Galeria de fotos do casamento
- [ ] Mapa do local com integração Google Maps
- [ ] Exportar lista de convidados em PDF/CSV
- [ ] Envio de convite digital por WhatsApp
- [ ] Notificações de lembretes de tarefas
- [ ] Seção de mesas/layout do salão (seating plan)
- [ ] Controle de presentes / lista de presentes
- [ ] Timeline do dia do casamento (cronograma)
