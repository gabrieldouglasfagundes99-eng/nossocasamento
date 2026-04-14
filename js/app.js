/* ===================================================
   NOSSO CASAMENTO - Main Application JS
   =================================================== */

// ─── STATE ─────────────────────────────────────────
const state = {
  config: null,
  guests: [],
  vendors: [],
  tasks: [],
  currentPage: 'dashboard',
  editingGuestId: null,
  editingVendorId: null,
  editingTaskId: null,
  guestFilter: 'all',
  vendorFilter: 'all',
  taskFilter: 'all',
  countdownInterval: null,
};

// ─── API HELPERS ───────────────────────────────────
async function apiGet(table, extra = '') {
  try {
    const res = await fetch(`tables/${table}?limit=500${extra}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch { return []; }
}

async function apiPost(table, body) {
  const res = await fetch(`tables/${table}`, {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  });
  return res.json();
}

async function apiPut(table, id, body) {
  const res = await fetch(`tables/${table}/${id}`, {
    method: 'PUT', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  });
  return res.json();
}

async function apiDelete(table, id) {
  await fetch(`tables/${table}/${id}`, { method: 'DELETE' });
}

// ─── UTILITY ───────────────────────────────────────
function fmtCurrency(value) {
  const num = parseFloat(value) || 0;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

function fmtDateShort(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch { return ''; }
}

function escHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str || ''));
  return d.innerHTML;
}

function showToast(msg, duration = 2200) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, duration);
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function getAvatarEmoji(type) {
  if (type === 'criança') return '🧒';
  if (type === 'bebê') return '👶';
  return '👤';
}

function getVendorEmoji(cat) {
  const map = {
    'Buffet': '🍽️', 'Decoração': '🌸', 'Fotografia': '📷', 'Filmagem': '🎬',
    'Música/DJ': '🎵', 'Bolo': '🎂', 'Convites': '💌', 'Vestido/Traje': '👗',
    'Flores': '💐', 'Local/Salão': '🏛️', 'Transporte': '🚗',
    'Maquiagem/Cabelo': '💄', 'Lua de mel': '✈️', 'Outros': '📦'
  };
  return map[cat] || '📦';
}

function isDateOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr + 'T23:59:59') < new Date();
}

// ─── INIT ───────────────────────────────────────────
async function init() {
  await loadAll();
  renderAll();
  setupEventListeners();
  startCountdown();

  // Hide splash
  setTimeout(() => {
    document.getElementById('splash-screen').classList.add('hide');
    document.getElementById('app').classList.remove('hidden');
  }, 1200);
}

async function loadAll() {
  const [configs, guests, vendors, tasks] = await Promise.all([
    apiGet('wedding_config'),
    apiGet('guests'),
    apiGet('vendors'),
    apiGet('tasks'),
  ]);

  state.config = configs.find(c => c.id === 'main') || configs[0] || null;
  state.guests = guests;
  state.vendors = vendors;
  state.tasks = tasks;
}

function renderAll() {
  renderConfig();
  renderDashboard();
  renderGuests();
  renderVendors();
  renderBudget();
  renderTasks();
}

// ─── CONFIG / HEADER ───────────────────────────────
function renderConfig() {
  const cfg = state.config;
  if (!cfg) return;
  const name = cfg.couple_name || '💍 Nosso Casamento';
  document.getElementById('couple-name-header').textContent = name.length > 22 ? name.slice(0,22)+'…' : name;

  if (cfg.cover_photo) {
    document.getElementById('hero-bg').style.backgroundImage = `url('${cfg.cover_photo}')`;
  }
}

// ─── COUNTDOWN ─────────────────────────────────────
function startCountdown() {
  if (state.countdownInterval) clearInterval(state.countdownInterval);
  updateCountdown();
  state.countdownInterval = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const cfg = state.config;
  const dateEl = document.getElementById('hero-date-text');
  const venueEl = document.getElementById('hero-venue-text');

  if (!cfg || !cfg.wedding_date) {
    ['cd-days','cd-hours','cd-minutes','cd-seconds'].forEach(id => {
      document.getElementById(id).textContent = '--';
    });
    dateEl.textContent = 'Configure a data do casamento ⚙️';
    venueEl.textContent = '';
    return;
  }

  const weddingDate = new Date(cfg.wedding_date);
  const now = new Date();
  const diff = weddingDate - now;

  if (diff <= 0) {
    ['cd-days','cd-hours','cd-minutes','cd-seconds'].forEach(id => {
      document.getElementById(id).textContent = '00';
    });
    dateEl.textContent = '🎊 Hoje é o grande dia!';
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
  document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
  document.getElementById('cd-minutes').textContent = String(minutes).padStart(2, '0');
  document.getElementById('cd-seconds').textContent = String(seconds).padStart(2, '0');

  dateEl.textContent = weddingDate.toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  });
  venueEl.textContent = cfg.venue || '';
}

// ─── DASHBOARD ─────────────────────────────────────
function renderDashboard() {
  // Stats
  const totalGuests = state.guests.length;
  const confirmedGuests = state.guests.filter(g => g.rsvp === 'confirmado').length;
  const contractedVendors = state.vendors.filter(v => v.status === 'contratado' || v.status === 'pago').length;
  const pendingTasks = state.tasks.filter(t => !t.completed).length;

  document.getElementById('stat-guests-num').textContent = totalGuests;
  document.getElementById('stat-confirmed-num').textContent = confirmedGuests;
  document.getElementById('stat-vendors-num').textContent = contractedVendors;
  document.getElementById('stat-tasks-num').textContent = pendingTasks;

  // Budget
  renderBudgetSummary();

  // Recent Tasks
  const pendingList = state.tasks.filter(t => !t.completed)
    .sort((a, b) => {
      if (a.due_date && b.due_date) return new Date(a.due_date) - new Date(b.due_date);
      if (a.due_date) return -1;
      return 1;
    }).slice(0, 5);

  const taskListEl = document.getElementById('dash-tasks-list');
  if (pendingList.length === 0) {
    taskListEl.innerHTML = '<p class="empty-msg">Nenhuma tarefa pendente 🎉</p>';
  } else {
    taskListEl.innerHTML = pendingList.map(t => `
      <div class="task-preview-item">
        <div class="task-dot priority-${t.priority || 'média'}"></div>
        <span class="task-preview-text">${escHtml(t.title)}</span>
        ${t.due_date ? `<span class="task-preview-due">${fmtDateShort(t.due_date)}</span>` : ''}
      </div>
    `).join('');
  }

  // Recent Vendors
  const contracted = state.vendors
    .filter(v => ['contratado','pago'].includes(v.status))
    .slice(0, 5);
  const vendorListEl = document.getElementById('dash-vendors-list');
  if (contracted.length === 0) {
    vendorListEl.innerHTML = '<p class="empty-msg">Nenhum fornecedor contratado ainda</p>';
  } else {
    vendorListEl.innerHTML = contracted.map(v => `
      <div class="vendor-preview-item">
        <span class="vendor-cat-badge">${getVendorEmoji(v.category)} ${escHtml(v.category || '')}</span>
        <span class="vendor-preview-name">${escHtml(v.name)}</span>
        <span class="vendor-preview-value">${fmtCurrency(v.contracted_value || v.planned_value)}</span>
      </div>
    `).join('');
  }
}

function renderBudgetSummary() {
  const cfg = state.config;
  const planned = (parseFloat(cfg?.budget_total) || 0) ||
    state.vendors.reduce((s, v) => s + (parseFloat(v.planned_value) || 0), 0);
  const contracted = state.vendors.reduce((s, v) => s + (parseFloat(v.contracted_value) || 0), 0);
  const paid = state.vendors.reduce((s, v) => s + (parseFloat(v.paid_value) || 0), 0);
  const remaining = Math.max(0, planned - contracted);
  const pct = planned > 0 ? Math.min(100, (contracted / planned * 100)) : 0;

  document.getElementById('dash-budget-planned').textContent = fmtCurrency(planned);
  document.getElementById('dash-budget-contracted').textContent = fmtCurrency(contracted);
  document.getElementById('dash-budget-paid').textContent = fmtCurrency(paid);
  document.getElementById('dash-budget-remaining').textContent = fmtCurrency(remaining);
  document.getElementById('budget-progress-fill').style.width = pct + '%';
}

// ─── GUESTS ────────────────────────────────────────
function renderGuests() {
  const search = (document.getElementById('guest-search')?.value || '').toLowerCase();
  const filter = state.guestFilter;

  let list = state.guests;

  if (filter === 'noivo') list = list.filter(g => g.side === 'noivo');
  else if (filter === 'noiva') list = list.filter(g => g.side === 'noiva');
  else if (['confirmado','pendente','recusado'].includes(filter)) list = list.filter(g => g.rsvp === filter);

  if (search) {
    list = list.filter(g =>
      g.name?.toLowerCase().includes(search) ||
      g.family_name?.toLowerCase().includes(search)
    );
  }

  // Summary counts
  const allGuests = state.guests;
  document.getElementById('guests-total-label').textContent = `${list.length} convidado${list.length !== 1 ? 's' : ''}`;
  document.getElementById('guests-adults-label').textContent = `${list.filter(g=>g.type==='adulto'||!g.type).length} adultos`;
  document.getElementById('guests-children-label').textContent = `${list.filter(g=>g.type==='criança'||g.type==='bebê').length} crianças/bebês`;

  // Filter counts
  document.getElementById('filter-all-count').textContent = state.guests.length;
  document.getElementById('filter-groom-count').textContent = state.guests.filter(g=>g.side==='noivo').length;
  document.getElementById('filter-bride-count').textContent = state.guests.filter(g=>g.side==='noiva').length;

  // Group by family
  const families = {};
  list.forEach(g => {
    const fam = g.family_name || 'Sem Família';
    if (!families[fam]) families[fam] = [];
    families[fam].push(g);
  });

  const container = document.getElementById('guests-by-family');
  const familyNames = Object.keys(families).sort();

  if (familyNames.length === 0) {
    container.innerHTML = `<p class="empty-msg empty-center">Nenhum convidado encontrado.<br>${filter !== 'all' || search ? 'Tente mudar o filtro.' : 'Clique em <strong>+</strong> para adicionar!'}</p>`;
    return;
  }

  // Update family datalist
  const datalist = document.getElementById('family-list');
  const allFamilies = [...new Set(state.guests.map(g => g.family_name).filter(Boolean))].sort();
  datalist.innerHTML = allFamilies.map(f => `<option value="${escHtml(f)}">`).join('');

  container.innerHTML = familyNames.map(fam => {
    const members = families[fam];
    const confirmed = members.filter(g => g.rsvp === 'confirmado').length;
    return `
      <div class="family-group">
        <div class="family-header">
          <span class="family-name">👨‍👩‍👧 ${escHtml(fam)}</span>
          <span class="family-count">${members.length} pessoa${members.length !== 1 ? 's' : ''} · ${confirmed} confirmado${confirmed !== 1 ? 's' : ''}</span>
        </div>
        ${members.map(g => renderGuestItem(g)).join('')}
      </div>
    `;
  }).join('');

  // Attach click events
  container.querySelectorAll('.guest-item').forEach(el => {
    el.addEventListener('click', () => openGuestEdit(el.dataset.id));
  });
}

function renderGuestItem(g) {
  const avatar = g.photo
    ? `<img src="${escHtml(g.photo)}" alt="" loading="lazy" onerror="this.parentElement.textContent='${getAvatarEmoji(g.type)}'">`
    : getAvatarEmoji(g.type);
  const rsvpClass = `rsvp-${g.rsvp || 'pendente'}`;
  const rsvpLabel = { confirmado: 'Confirmado', pendente: 'Pendente', recusado: 'Recusado' }[g.rsvp] || 'Pendente';
  const typeLabel = g.type === 'criança' ? ' · Criança' : g.type === 'bebê' ? ' · Bebê' : '';

  return `
    <div class="guest-item" data-id="${g.id}">
      <div class="guest-avatar">${typeof avatar === 'string' && avatar.startsWith('<img') ? avatar : `<span>${avatar}</span>`}</div>
      <div class="guest-info">
        <div class="guest-name">${escHtml(g.name)}</div>
        <div class="guest-meta">${escHtml(g.side || '')}${typeLabel}${g.phone ? ' · ' + g.phone : ''}</div>
      </div>
      <span class="rsvp-badge ${rsvpClass}">${rsvpLabel}</span>
    </div>
  `;
}

// ─── VENDORS ───────────────────────────────────────
function renderVendors() {
  const search = (document.getElementById('vendor-search')?.value || '').toLowerCase();
  const filter = state.vendorFilter;

  let list = state.vendors;

  if (filter === 'contratado') list = list.filter(v => v.status === 'contratado' || v.status === 'pago');
  else if (filter === 'pesquisando') list = list.filter(v => v.status === 'pesquisando' || v.status === 'orçamento solicitado');
  else if (filter === 'pago') list = list.filter(v => v.status === 'pago');

  if (search) {
    list = list.filter(v =>
      v.name?.toLowerCase().includes(search) ||
      v.category?.toLowerCase().includes(search) ||
      v.contact_name?.toLowerCase().includes(search)
    );
  }

  const container = document.getElementById('vendors-list');
  if (list.length === 0) {
    container.innerHTML = `<p class="empty-msg empty-center">${filter !== 'all' || search ? 'Nenhum resultado.' : 'Nenhum fornecedor adicionado.<br>Clique em <strong>+</strong> para adicionar!'}</p>`;
    return;
  }

  container.innerHTML = list.map(v => renderVendorCard(v)).join('');
  container.querySelectorAll('.vendor-card').forEach(el => {
    el.addEventListener('click', () => openVendorEdit(el.dataset.id));
  });
}

function renderVendorCard(v) {
  const statusLabel = {
    'pesquisando': 'Pesquisando', 'orçamento solicitado': 'Orçamento', 
    'contratado': 'Contratado', 'pago': 'Pago', 'cancelado': 'Cancelado'
  }[v.status] || v.status;

  const statusClass = {
    'pesquisando': 'pesquisando', 'orçamento solicitado': 'orçamento',
    'contratado': 'contratado', 'pago': 'pago', 'cancelado': 'cancelado'
  }[v.status] || 'pesquisando';

  const planned = parseFloat(v.planned_value) || 0;
  const contracted = parseFloat(v.contracted_value) || 0;
  const paid = parseFloat(v.paid_value) || 0;
  const remaining = Math.max(0, contracted - paid);

  const logo = v.photo
    ? `<img src="${escHtml(v.photo)}" alt="" loading="lazy" onerror="this.textContent='${getVendorEmoji(v.category)}'">`
    : getVendorEmoji(v.category);

  return `
    <div class="vendor-card" data-id="${v.id}">
      <div class="vendor-card-header">
        <div class="vendor-logo">${typeof logo === 'string' && logo.startsWith('<img') ? logo : logo}</div>
        <div class="vendor-card-info">
          <div class="vendor-card-name">${escHtml(v.name)}</div>
          <div class="vendor-card-cat">${escHtml(v.category || '')}${v.contact_name ? ' · ' + escHtml(v.contact_name) : ''}</div>
        </div>
        <span class="vendor-status-badge status-${statusClass}">${statusLabel}</span>
      </div>
      <div class="vendor-card-values">
        <div class="vendor-val-item">
          <span class="vendor-val-label">Planejado</span>
          <span class="vendor-val-num val-planned">${fmtCurrency(planned)}</span>
        </div>
        <div class="vendor-val-item">
          <span class="vendor-val-label">Contratado</span>
          <span class="vendor-val-num val-contracted">${fmtCurrency(contracted)}</span>
        </div>
        <div class="vendor-val-item">
          <span class="vendor-val-label">Pago</span>
          <span class="vendor-val-num val-paid">${fmtCurrency(paid)}</span>
        </div>
        <div class="vendor-val-item">
          <span class="vendor-val-label">Restante</span>
          <span class="vendor-val-num val-remaining">${fmtCurrency(remaining)}</span>
        </div>
      </div>
    </div>
  `;
}

// ─── BUDGET ────────────────────────────────────────
function renderBudget() {
  const cfg = state.config;
  const budgetTotal = parseFloat(cfg?.budget_total) || 0;
  const planned = budgetTotal ||
    state.vendors.reduce((s, v) => s + (parseFloat(v.planned_value) || 0), 0);
  const contracted = state.vendors.reduce((s, v) => s + (parseFloat(v.contracted_value) || 0), 0);
  const paid = state.vendors.reduce((s, v) => s + (parseFloat(v.paid_value) || 0), 0);
  const remaining = Math.max(0, planned - contracted);

  document.getElementById('bh-planned').textContent = fmtCurrency(planned);
  document.getElementById('bh-contracted').textContent = fmtCurrency(contracted);
  document.getElementById('bh-paid').textContent = fmtCurrency(paid);
  document.getElementById('bh-remaining').textContent = fmtCurrency(remaining);

  // By category
  const cats = {};
  state.vendors.forEach(v => {
    const cat = v.category || 'Outros';
    if (!cats[cat]) cats[cat] = { planned: 0, contracted: 0, paid: 0 };
    cats[cat].planned += parseFloat(v.planned_value) || 0;
    cats[cat].contracted += parseFloat(v.contracted_value) || 0;
    cats[cat].paid += parseFloat(v.paid_value) || 0;
  });

  const catEl = document.getElementById('budget-by-category');
  const catNames = Object.keys(cats).sort((a,b) => cats[b].contracted - cats[a].contracted);
  if (catNames.length === 0) {
    catEl.innerHTML = '<p class="empty-msg">Adicione fornecedores para ver o orçamento por categoria</p>';
  } else {
    catEl.innerHTML = catNames.map(cat => {
      const val = cats[cat].contracted || cats[cat].planned;
      const pct = contracted > 0 ? (val / contracted * 100).toFixed(0) : 0;
      return `
        <div class="budget-cat-row">
          <div class="budget-cat-info">
            <span class="budget-cat-name">${getVendorEmoji(cat)} ${escHtml(cat)}</span>
            <span class="budget-cat-pct">${pct}% · ${fmtCurrency(val)}</span>
          </div>
          <div class="budget-cat-bar">
            <div class="budget-cat-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Detail list
  const detailEl = document.getElementById('budget-detail-list');
  if (state.vendors.length === 0) {
    detailEl.innerHTML = '<p class="empty-msg">Sem fornecedores cadastrados</p>';
  } else {
    detailEl.innerHTML = state.vendors
      .sort((a,b) => (parseFloat(b.contracted_value)||0) - (parseFloat(a.contracted_value)||0))
      .map(v => `
        <div class="budget-detail-row">
          <span class="budget-detail-cat">${getVendorEmoji(v.category)} ${escHtml(v.category || '')}</span>
          <span class="budget-detail-name">${escHtml(v.name)}</span>
          <div class="budget-detail-vals">
            <div class="budget-detail-contracted">${fmtCurrency(v.contracted_value || v.planned_value)}</div>
            ${v.paid_value ? `<div class="budget-detail-paid">Pago: ${fmtCurrency(v.paid_value)}</div>` : ''}
          </div>
        </div>
      `).join('');
  }
}

// ─── TASKS ─────────────────────────────────────────
function renderTasks() {
  const filter = document.getElementById('task-filter-select')?.value || 'all';
  let list = state.tasks;

  if (filter === 'pending') list = list.filter(t => !t.completed);
  else if (filter === 'done') list = list.filter(t => t.completed);
  else if (filter === 'noivo') list = list.filter(t => t.assigned_to === 'noivo');
  else if (filter === 'noiva') list = list.filter(t => t.assigned_to === 'noiva');
  else if (filter === 'alta') list = list.filter(t => t.priority === 'alta');

  list = list.sort((a,b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const pOrder = { alta: 0, média: 1, baixa: 2 };
    return (pOrder[a.priority] || 1) - (pOrder[b.priority] || 1);
  });

  const total = state.tasks.length;
  const done = state.tasks.filter(t => t.completed).length;
  const pct = total > 0 ? (done / total * 100).toFixed(0) : 0;

  document.getElementById('tasks-done-count').textContent = done;
  document.getElementById('tasks-total-count').textContent = total;
  document.getElementById('tasks-progress-fill').style.width = pct + '%';

  const container = document.getElementById('tasks-list');
  if (list.length === 0) {
    container.innerHTML = `<p class="empty-msg empty-center">${filter !== 'all' ? 'Nenhuma tarefa neste filtro.' : 'Nenhuma tarefa. Clique em <strong>+</strong> para adicionar!'}</p>`;
    return;
  }

  container.innerHTML = list.map(t => {
    const dueClass = !t.completed && isDateOverdue(t.due_date) ? 'overdue' : '';
    const assignedLabels = { noivo: '🤵 Noivo', noiva: '👰 Noiva', ambos: '👫 Ambos' };
    return `
      <div class="task-item ${t.completed ? 'completed' : ''}" data-id="${t.id}">
        <div class="task-checkbox ${t.completed ? 'checked' : ''}" data-check="${t.id}">
          ${t.completed ? '<i class="fas fa-check"></i>' : ''}
        </div>
        <div class="task-body">
          <div class="task-title-text">${escHtml(t.title)}</div>
          <div class="task-meta-row">
            ${t.due_date ? `<span class="task-due ${dueClass}"><i class="fas fa-calendar-alt"></i> ${fmtDateShort(t.due_date)}</span>` : ''}
            ${t.assigned_to ? `<span class="task-assigned-badge">${assignedLabels[t.assigned_to] || t.assigned_to}</span>` : ''}
            ${t.priority ? `<span class="task-priority-badge task-priority-${t.priority}">${t.priority}</span>` : ''}
            ${t.category ? `<span class="task-assigned-badge">${escHtml(t.category)}</span>` : ''}
          </div>
        </div>
        <button class="task-edit-btn" data-edit="${t.id}"><i class="fas fa-pencil-alt"></i></button>
      </div>
    `;
  }).join('');

  // Events: checkbox + edit
  container.querySelectorAll('[data-check]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleTask(el.dataset.check);
    });
  });
  container.querySelectorAll('[data-edit]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openTaskEdit(el.dataset.edit);
    });
  });
}

// ─── PAGE SWITCHING ────────────────────────────────
function switchPage(page) {
  state.currentPage = page;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  const navItem = document.querySelector(`[data-page="${page}"]`);
  if (navItem) navItem.classList.add('active');

  // Refresh content on tab switch
  if (page === 'budget') renderBudget();
  if (page === 'dashboard') renderDashboard();
}

// ─── EVENT LISTENERS ──────────────────────────────
function setupEventListeners() {
  // Bottom nav
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchPage(btn.dataset.page));
  });

  // Stat cards quick nav
  document.getElementById('stat-guests').addEventListener('click', () => switchPage('guests'));
  document.getElementById('stat-vendors').addEventListener('click', () => switchPage('vendors'));
  document.getElementById('stat-tasks').addEventListener('click', () => switchPage('tasks'));
  document.getElementById('stat-confirmed').addEventListener('click', () => {
    state.guestFilter = 'confirmado';
    updateGuestFilterUI();
    switchPage('guests');
  });

  // Config
  document.getElementById('btn-config').addEventListener('click', openConfigModal);
  document.getElementById('btn-save-config').addEventListener('click', saveConfig);

  // Share
  document.getElementById('btn-share').addEventListener('click', shareApp);

  // Guest
  document.getElementById('btn-add-guest').addEventListener('click', openGuestNew);
  document.getElementById('btn-save-guest').addEventListener('click', saveGuest);
  document.getElementById('btn-delete-guest').addEventListener('click', deleteGuest);
  document.getElementById('guest-search').addEventListener('input', renderGuests);

  // Guest filters
  document.querySelectorAll('#guest-filters .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      state.guestFilter = chip.dataset.filter;
      updateGuestFilterUI();
      renderGuests();
    });
  });

  // Vendor
  document.getElementById('btn-add-vendor').addEventListener('click', openVendorNew);
  document.getElementById('btn-save-vendor').addEventListener('click', saveVendor);
  document.getElementById('btn-delete-vendor').addEventListener('click', deleteVendor);
  document.getElementById('vendor-search').addEventListener('input', renderVendors);

  // Vendor filters
  document.querySelectorAll('[data-vfilter]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-vfilter]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.vendorFilter = chip.dataset.vfilter;
      renderVendors();
    });
  });

  // Task
  document.getElementById('btn-add-task').addEventListener('click', openTaskNew);
  document.getElementById('btn-save-task').addEventListener('click', saveTask);
  document.getElementById('btn-delete-task').addEventListener('click', deleteTask);
  document.getElementById('task-filter-select').addEventListener('change', renderTasks);

  // RSVP buttons
  document.querySelectorAll('.rsvp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.rsvp-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('guest-rsvp').value = btn.dataset.rsvp;
    });
  });

  // Config photo preview
  document.getElementById('cfg-cover-photo').addEventListener('input', function() {
    const preview = document.getElementById('cfg-cover-preview');
    if (this.value) {
      preview.innerHTML = `<img src="${this.value}" alt="Capa" onerror="this.parentElement.classList.add('hidden')" onload="this.parentElement.classList.remove('hidden')">`;
    } else {
      preview.classList.add('hidden');
    }
  });

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // Close modal buttons
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
}

function updateGuestFilterUI() {
  document.querySelectorAll('#guest-filters .chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === state.guestFilter);
  });
}

// ─── CONFIG MODAL ─────────────────────────────────
function openConfigModal() {
  const cfg = state.config;
  if (cfg) {
    document.getElementById('cfg-couple-name').value = cfg.couple_name || '';
    if (cfg.wedding_date) {
      const d = new Date(cfg.wedding_date);
      const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString().slice(0,16);
      document.getElementById('cfg-wedding-date').value = local;
    } else {
      document.getElementById('cfg-wedding-date').value = '';
    }
    document.getElementById('cfg-venue').value = cfg.venue || '';
    document.getElementById('cfg-budget').value = cfg.budget_total || '';
    document.getElementById('cfg-cover-photo').value = cfg.cover_photo || '';
    document.getElementById('cfg-notes').value = cfg.notes || '';

    if (cfg.cover_photo) {
      const preview = document.getElementById('cfg-cover-preview');
      preview.innerHTML = `<img src="${cfg.cover_photo}" alt="Capa">`;
      preview.classList.remove('hidden');
    }
  }
  openModal('modal-config');
}

async function saveConfig() {
  const body = {
    couple_name: document.getElementById('cfg-couple-name').value.trim() || '💍 Nosso Casamento',
    wedding_date: document.getElementById('cfg-wedding-date').value || null,
    venue: document.getElementById('cfg-venue').value.trim(),
    budget_total: parseFloat(document.getElementById('cfg-budget').value) || 0,
    cover_photo: document.getElementById('cfg-cover-photo').value.trim(),
    notes: document.getElementById('cfg-notes').value.trim(),
  };

  try {
    let result;
    if (state.config) {
      result = await apiPut('wedding_config', state.config.id, { ...state.config, ...body });
    } else {
      result = await apiPost('wedding_config', { id: 'main', ...body });
    }
    state.config = result;
    closeModal('modal-config');
    renderConfig();
    renderDashboard();
    startCountdown();
    showToast('✅ Configurações salvas!');
  } catch(e) {
    showToast('❌ Erro ao salvar. Tente novamente.');
  }
}

// ─── GUEST MODAL ───────────────────────────────────
function openGuestNew() {
  state.editingGuestId = null;
  document.getElementById('guest-modal-title').textContent = '👤 Novo Convidado';
  document.getElementById('btn-delete-guest').style.display = 'none';

  // Reset form
  ['guest-name','guest-family','guest-phone','guest-email','guest-photo','guest-notes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('guest-type').value = 'adulto';
  document.getElementById('guest-side').value = 'noivo';
  document.getElementById('guest-rsvp').value = 'pendente';
  document.querySelectorAll('.rsvp-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.rsvp === 'pendente');
  });

  openModal('modal-guest');
}

function openGuestEdit(id) {
  const guest = state.guests.find(g => g.id === id);
  if (!guest) return;

  state.editingGuestId = id;
  document.getElementById('guest-modal-title').textContent = '✏️ Editar Convidado';
  document.getElementById('btn-delete-guest').style.display = 'block';

  document.getElementById('guest-name').value = guest.name || '';
  document.getElementById('guest-family').value = guest.family_name || '';
  document.getElementById('guest-type').value = guest.type || 'adulto';
  document.getElementById('guest-side').value = guest.side || 'noivo';
  document.getElementById('guest-rsvp').value = guest.rsvp || 'pendente';
  document.getElementById('guest-phone').value = guest.phone || '';
  document.getElementById('guest-email').value = guest.email || '';
  document.getElementById('guest-photo').value = guest.photo || '';
  document.getElementById('guest-notes').value = guest.notes || '';

  document.querySelectorAll('.rsvp-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.rsvp === (guest.rsvp || 'pendente'));
  });

  openModal('modal-guest');
}

async function saveGuest() {
  const name = document.getElementById('guest-name').value.trim();
  const family = document.getElementById('guest-family').value.trim();

  if (!name) { showToast('⚠️ Informe o nome do convidado'); return; }
  if (!family) { showToast('⚠️ Informe a família/grupo'); return; }

  const body = {
    name,
    family_name: family,
    type: document.getElementById('guest-type').value,
    side: document.getElementById('guest-side').value,
    rsvp: document.getElementById('guest-rsvp').value || 'pendente',
    phone: document.getElementById('guest-phone').value.trim(),
    email: document.getElementById('guest-email').value.trim(),
    photo: document.getElementById('guest-photo').value.trim(),
    notes: document.getElementById('guest-notes').value.trim(),
  };

  try {
    if (state.editingGuestId) {
      const updated = await apiPut('guests', state.editingGuestId, body);
      const idx = state.guests.findIndex(g => g.id === state.editingGuestId);
      if (idx >= 0) state.guests[idx] = updated;
      showToast('✅ Convidado atualizado!');
    } else {
      const created = await apiPost('guests', body);
      state.guests.push(created);
      showToast('✅ Convidado adicionado!');
    }
    closeModal('modal-guest');
    renderGuests();
    renderDashboard();
  } catch(e) {
    showToast('❌ Erro ao salvar. Tente novamente.');
  }
}

async function deleteGuest() {
  if (!state.editingGuestId) return;
  if (!confirm('Excluir este convidado?')) return;

  try {
    await apiDelete('guests', state.editingGuestId);
    state.guests = state.guests.filter(g => g.id !== state.editingGuestId);
    closeModal('modal-guest');
    renderGuests();
    renderDashboard();
    showToast('🗑️ Convidado removido');
  } catch(e) {
    showToast('❌ Erro ao excluir.');
  }
}

// ─── VENDOR MODAL ─────────────────────────────────
function openVendorNew() {
  state.editingVendorId = null;
  document.getElementById('vendor-modal-title').textContent = '🏪 Novo Fornecedor';
  document.getElementById('btn-delete-vendor').style.display = 'none';

  ['vendor-name','vendor-contact','vendor-phone','vendor-email','vendor-website','vendor-photo','vendor-notes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  ['vendor-planned','vendor-contracted','vendor-paid'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('vendor-category').value = '';
  document.getElementById('vendor-status').value = 'pesquisando';

  openModal('modal-vendor');
}

function openVendorEdit(id) {
  const v = state.vendors.find(v => v.id === id);
  if (!v) return;

  state.editingVendorId = id;
  document.getElementById('vendor-modal-title').textContent = '✏️ Editar Fornecedor';
  document.getElementById('btn-delete-vendor').style.display = 'block';

  document.getElementById('vendor-category').value = v.category || '';
  document.getElementById('vendor-name').value = v.name || '';
  document.getElementById('vendor-contact').value = v.contact_name || '';
  document.getElementById('vendor-phone').value = v.phone || '';
  document.getElementById('vendor-status').value = v.status || 'pesquisando';
  document.getElementById('vendor-email').value = v.email || '';
  document.getElementById('vendor-website').value = v.website || '';
  document.getElementById('vendor-planned').value = v.planned_value || '';
  document.getElementById('vendor-contracted').value = v.contracted_value || '';
  document.getElementById('vendor-paid').value = v.paid_value || '';
  document.getElementById('vendor-photo').value = v.photo || '';
  document.getElementById('vendor-notes').value = v.notes || '';

  openModal('modal-vendor');
}

async function saveVendor() {
  const name = document.getElementById('vendor-name').value.trim();
  const category = document.getElementById('vendor-category').value;

  if (!name) { showToast('⚠️ Informe o nome do fornecedor'); return; }
  if (!category) { showToast('⚠️ Selecione a categoria'); return; }

  const body = {
    category,
    name,
    contact_name: document.getElementById('vendor-contact').value.trim(),
    phone: document.getElementById('vendor-phone').value.trim(),
    status: document.getElementById('vendor-status').value,
    email: document.getElementById('vendor-email').value.trim(),
    website: document.getElementById('vendor-website').value.trim(),
    planned_value: parseFloat(document.getElementById('vendor-planned').value) || 0,
    contracted_value: parseFloat(document.getElementById('vendor-contracted').value) || 0,
    paid_value: parseFloat(document.getElementById('vendor-paid').value) || 0,
    photo: document.getElementById('vendor-photo').value.trim(),
    notes: document.getElementById('vendor-notes').value.trim(),
  };

  try {
    if (state.editingVendorId) {
      const updated = await apiPut('vendors', state.editingVendorId, body);
      const idx = state.vendors.findIndex(v => v.id === state.editingVendorId);
      if (idx >= 0) state.vendors[idx] = updated;
      showToast('✅ Fornecedor atualizado!');
    } else {
      const created = await apiPost('vendors', body);
      state.vendors.push(created);
      showToast('✅ Fornecedor adicionado!');
    }
    closeModal('modal-vendor');
    renderVendors();
    renderBudget();
    renderDashboard();
  } catch(e) {
    showToast('❌ Erro ao salvar. Tente novamente.');
  }
}

async function deleteVendor() {
  if (!state.editingVendorId) return;
  if (!confirm('Excluir este fornecedor?')) return;

  try {
    await apiDelete('vendors', state.editingVendorId);
    state.vendors = state.vendors.filter(v => v.id !== state.editingVendorId);
    closeModal('modal-vendor');
    renderVendors();
    renderBudget();
    renderDashboard();
    showToast('🗑️ Fornecedor removido');
  } catch(e) {
    showToast('❌ Erro ao excluir.');
  }
}

// ─── TASK MODAL ────────────────────────────────────
function openTaskNew() {
  state.editingTaskId = null;
  document.getElementById('task-modal-title').textContent = '📋 Nova Tarefa';
  document.getElementById('btn-delete-task').style.display = 'none';

  document.getElementById('task-title').value = '';
  document.getElementById('task-category').value = '';
  document.getElementById('task-due-date').value = '';
  document.getElementById('task-priority').value = 'média';
  document.getElementById('task-assigned').value = 'ambos';
  document.getElementById('task-notes').value = '';

  openModal('modal-task');
}

function openTaskEdit(id) {
  const t = state.tasks.find(t => t.id === id);
  if (!t) return;

  state.editingTaskId = id;
  document.getElementById('task-modal-title').textContent = '✏️ Editar Tarefa';
  document.getElementById('btn-delete-task').style.display = 'block';

  document.getElementById('task-title').value = t.title || '';
  document.getElementById('task-category').value = t.category || '';
  document.getElementById('task-due-date').value = t.due_date || '';
  document.getElementById('task-priority').value = t.priority || 'média';
  document.getElementById('task-assigned').value = t.assigned_to || 'ambos';
  document.getElementById('task-notes').value = t.notes || '';

  openModal('modal-task');
}

async function saveTask() {
  const title = document.getElementById('task-title').value.trim();
  if (!title) { showToast('⚠️ Informe o título da tarefa'); return; }

  const body = {
    title,
    category: document.getElementById('task-category').value.trim(),
    due_date: document.getElementById('task-due-date').value || null,
    priority: document.getElementById('task-priority').value,
    assigned_to: document.getElementById('task-assigned').value,
    notes: document.getElementById('task-notes').value.trim(),
    completed: false,
  };

  try {
    if (state.editingTaskId) {
      const existing = state.tasks.find(t => t.id === state.editingTaskId);
      body.completed = existing?.completed || false;
      const updated = await apiPut('tasks', state.editingTaskId, body);
      const idx = state.tasks.findIndex(t => t.id === state.editingTaskId);
      if (idx >= 0) state.tasks[idx] = updated;
      showToast('✅ Tarefa atualizada!');
    } else {
      const created = await apiPost('tasks', body);
      state.tasks.push(created);
      showToast('✅ Tarefa adicionada!');
    }
    closeModal('modal-task');
    renderTasks();
    renderDashboard();
  } catch(e) {
    showToast('❌ Erro ao salvar. Tente novamente.');
  }
}

async function deleteTask() {
  if (!state.editingTaskId) return;
  if (!confirm('Excluir esta tarefa?')) return;

  try {
    await apiDelete('tasks', state.editingTaskId);
    state.tasks = state.tasks.filter(t => t.id !== state.editingTaskId);
    closeModal('modal-task');
    renderTasks();
    renderDashboard();
    showToast('🗑️ Tarefa removida');
  } catch(e) {
    showToast('❌ Erro ao excluir.');
  }
}

async function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;

  try {
    const updated = await apiPut('tasks', id, { ...task, completed: !task.completed });
    const idx = state.tasks.findIndex(t => t.id === id);
    if (idx >= 0) state.tasks[idx] = updated;
    renderTasks();
    renderDashboard();
    if (updated.completed) showToast('✅ Tarefa concluída!');
  } catch(e) {
    showToast('❌ Erro ao atualizar tarefa.');
  }
}

// ─── SHARE ────────────────────────────────────────
function shareApp() {
  const url = window.location.href;
  if (navigator.share) {
    navigator.share({
      title: state.config?.couple_name || 'Nosso Casamento 💍',
      text: 'Acesse nosso planejador de casamento!',
      url,
    }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(url).then(() => {
      showToast('🔗 Link copiado!');
    }).catch(() => {
      showToast('📋 ' + url);
    });
  }
}

// ─── START ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);
