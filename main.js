const API_BASE = 'http://localhost:3000'; // Troque pela URL da sua API

// ------- Código comum -------

function criarElementoTaxado(t, isAdmin = false) {
  if (!isAdmin) {
    return `
      <div class="taxado">
        <img src="${t.foto}" alt="Foto de ${t.nome}" />
        <div class="taxado-info">
          <h3>${t.nome}</h3>
          <div class="caso">${t.caso.charAt(0).toUpperCase() + t.caso.slice(1)}</div>
          <p>${t.descricao}</p>
          <div class="provas">
            ${t.provas.map(p => `<img src="${p}" alt="Prova" />`).join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    return `
      <div class="taxado taxado-admin" data-id="${t.id}">
        <div style="display:flex; align-items:center; gap:1rem; flex:1;">
          <img src="${t.foto}" alt="Foto de ${t.nome}" />
          <div class="taxado-info">
            <h3>${t.nome}</h3>
            <div class="caso">${t.caso.charAt(0).toUpperCase() + t.caso.slice(1)}</div>
            <p>${t.descricao}</p>
            <div class="provas">
              ${t.provas.map(p => `<img src="${p}" alt="Prova" />`).join('')}
            </div>
          </div>
        </div>
        <button class="btn-remover">Remover</button>
      </div>
    `;
  }
}

// -------- Página index.html --------

if (document.getElementById('lista-taxados')) {
  const countConfirmado = document.getElementById('count-confirmado');
  const countAnalise = document.getElementById('count-analise');
  const listaTaxados = document.getElementById('lista-taxados');
  const searchInput = document.getElementById('search');
  
  let taxados = [];
  
  async function carregarTaxados() {
    try {
      const res = await fetch(`${API_BASE}/taxados`);
      taxados = await res.json();
      atualizarContadores();
      mostrarTaxados(taxados);
    } catch (e) {
      listaTaxados.innerHTML = '<p>Erro ao carregar taxados.</p>';
    }
  }
  
  function atualizarContadores() {
    const confirmados = taxados.filter(t => t.caso === 'confirmado').length;
    const analise = taxados.filter(t => t.caso === 'análise').length;
    countConfirmado.textContent = `Confirmados: ${confirmados}`;
    countAnalise.textContent = `Em análise: ${analise}`;
  }
  
  function mostrarTaxados(taxadosFiltrados) {
    if (taxadosFiltrados.length === 0) {
      listaTaxados.innerHTML = '<p>Nenhum taxado encontrado.</p>';
      return;
    }
    
    listaTaxados.innerHTML = taxadosFiltrados.map(t => criarElementoTaxado(t)).join('');
  }
  
  searchInput.addEventListener('input', () => {
    const termo = searchInput.value.toLowerCase();
    const filtrados = taxados.filter(t => t.nome.toLowerCase().includes(termo));
    mostrarTaxados(filtrados);
  });
  
  carregarTaxados();
}

// -------- Página admin.html --------

if (document.getElementById('login-form')) {
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const loginContainer = document.getElementById('login-container');
  const adminPanel = document.getElementById('admin-panel');
  const headerTitle = document.getElementById('header-title');
  
  const searchAdmin = document.getElementById('search-admin');
  const listaTaxadosAdmin = document.getElementById('lista-taxados-admin');
  const btnAddTaxado = document.getElementById('btn-add-taxado');
  const formAddContainer = document.getElementById('form-add');
  const addTaxadoForm = document.getElementById('add-taxado-form');
  const cancelAdd = document.getElementById('cancel-add');
  
  let taxadosAdmin = [];
  
  // Login fixo
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const user = loginForm.username.value.trim();
    const pass = loginForm.password.value.trim();
    
    if (user === 'Astra' && pass === 'vision10') {
      loginContainer.style.display = 'none';
      adminPanel.style.display = 'block';
      headerTitle.textContent = 'Astra Admins';
      carregarTaxadosAdmin();
    } else {
      loginError.style.display = 'block';
      loginError.textContent = 'Usuário ou senha incorretos.';
    }
  });
  
  async function carregarTaxadosAdmin() {
    try {
      const res = await fetch(`${API_BASE}/taxados`);
      taxadosAdmin = await res.json();
      mostrarTaxadosAdmin(taxadosAdmin);
    } catch (e) {
      listaTaxadosAdmin.innerHTML = '<p>Erro ao carregar taxados.</p>';
    }
  }
  
  function mostrarTaxadosAdmin(taxadosFiltrados) {
    if (taxadosFiltrados.length === 0) {
      listaTaxadosAdmin.innerHTML = '<p>Nenhum taxado encontrado.</p>';
      return;
    }
    listaTaxadosAdmin.innerHTML = taxadosFiltrados.map(t => criarElementoTaxado(t, true)).join('');
    
    // Adiciona eventos remover
    document.querySelectorAll('.btn-remover').forEach(btn => {
      btn.addEventListener('click', async (ev) => {
        const taxadoDiv = ev.target.closest('.taxado-admin');
        const id = taxadoDiv.getAttribute('data-id');
        if (confirm('Tem certeza que deseja remover este taxado?')) {
          try {
            const res = await fetch(`${API_BASE}/taxados/${id}`, { method: 'DELETE' });
            if (res.ok) {
              // Remove da lista local e atualiza UI
              taxadosAdmin = taxadosAdmin.filter(t => t.id != id);
              mostrarTaxadosAdmin(taxadosAdmin);
            } else {
              alert('Erro ao remover taxado.');
            }
          } catch {
            alert('Erro ao remover taxado.');
          }
        }
      });
    });
  }
  
  searchAdmin.addEventListener('input', () => {
    const termo = searchAdmin.value.toLowerCase();
    const filtrados = taxadosAdmin.filter(t => t.nome.toLowerCase().includes(termo));
    mostrarTaxadosAdmin(filtrados);
  });
  
  btnAddTaxado.addEventListener('click', () => {
    formAddContainer.style.display = 'block';
    btnAddTaxado.style.display = 'none';
  });
  
  cancelAdd.addEventListener('click', () => {
    formAddContainer.style.display = 'none';
    btnAddTaxado.style.display = 'inline-block';
    addTaxadoForm.reset();
  });
  
  addTaxadoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nome = document.getElementById('nome').value.trim();
    const foto = document.getElementById('foto').value.trim();
    const caso = document.getElementById('caso').value;
    const descricao = document.getElementById('descricao').value.trim();
    const provasRaw = document.getElementById('provas').value.trim();
    
    const provas = provasRaw ? provasRaw.split(',').map(s => s.trim()).filter(s => s) : [];
    
    // Validações simples
    if (!nome || !foto || !caso || !descricao) {
      alert('Preencha todos os campos obrigatórios.');
      return;
    }
    if (caso !== 'análise' && caso !== 'confirmado') {
      alert('Campo "caso" inválido.');
      return;
    }
    
    const novoTaxado = { nome, foto, caso, descricao, provas };
    
    try {
      const res = await fetch(`${API_BASE}/taxados`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novoTaxado)
      });
      
      if (res.ok) {
        const data = await res.json();
        alert('Taxado adicionado com sucesso!');
        formAddContainer.style.display = 'none';
        btnAddTaxado.style.display = 'inline-block';
        addTaxadoForm.reset();
        
        // Atualiza lista local e UI
        novoTaxado.id = data.id;
        taxadosAdmin.push(novoTaxado);
        mostrarTaxadosAdmin(taxadosAdmin);
      } else {
        alert('Erro ao adicionar taxado.');
      }
    } catch {
      alert('Erro ao adicionar taxado.');
    }
  });
}