// Estado global do dashboard do docente
let estadoDocente = {
  professorNome: 'Prof. Maria Silva',
  atividades: [
    {
      id: 1,
      titulo: 'Álgebra Linear Básica',
      disciplina: 'matematica',
      dificuldade: 'medio',
      tempo: 45,
      descricao: 'Exercícios fundamentais de álgebra linear',
      criadaEm: new Date('2025-01-15')
    },
    {
      id: 2,
      titulo: 'Interpretação Textual',
      disciplina: 'portugues',
      dificuldade: 'facil',
      tempo: 30,
      descricao: 'Análise e interpretação de textos diversos',
      criadaEm: new Date('2025-01-20')
    }
  ],
  entrevistas: [
    {
      id: 1,
      pergunta: 'Como você se sente em relação aos seus estudos atualmente?',
      tipo: 'psicologica',
      criadaEm: new Date('2025-01-10')
    },
    {
      id: 2,
      pergunta: 'Quais disciplinas você considera mais desafiadoras?',
      tipo: 'academica',
      criadaEm: new Date('2025-01-12')
    }
  ],
  estudantes: [
    {
      id: 1,
      nome: 'João Silva',
      atividadesConcluidas: 8,
      atividadesErradas: 2,
      statusPsicologico: 85,
      ultimoAcesso: new Date('2025-02-01')
    },
    {
      id: 2,
      nome: 'Maria Santos',
      atividadesConcluidas: 12,
      atividadesErradas: 1,
      statusPsicologico: 92,
      ultimoAcesso: new Date('2025-02-02')
    },
    {
      id: 3,
      nome: 'Pedro Costa',
      atividadesConcluidas: 5,
      atividadesErradas: 4,
      statusPsicologico: 45,
      ultimoAcesso: new Date('2025-01-30')
    }
  ],
  secaoAtual: 'dashboard',
  editandoAtividade: null,
  editandoEntrevista: null
};

// Mapeamento de disciplinas
const disciplinas = {
  matematica: 'Matemática',
  portugues: 'Português',
  computacao: 'Ciências da Computação',
  historia: 'História',
  ciencias: 'Ciências'
};

const dificuldades = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil'
};

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
  inicializarApp();
  carregarDados();
  atualizarEstatisticas();
  renderizarAtividades();
  renderizarEntrevistas();
  renderizarEstudantes();
  
  // Adicionar event listener para mobile menu
  if (window.innerWidth <= 768) {
    adicionarMobileMenu();
  }
});

function inicializarApp() {
  document.getElementById('professor-name').textContent = estadoDocente.professorNome;
  mostrarNotificacao('Dashboard carregado com sucesso!', 'sucesso');
}

// Navegação entre seções
function mostrarSecao(secao) {
  // Remove classe active de todos os nav-items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Remove classe active de todas as seções
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Adiciona classe active à navegação atual
  event.target.closest('.nav-item').classList.add('active');
  
  // Mostra a seção correspondente
  const secaoElement = document.getElementById(secao + '-section');
  if (secaoElement) {
    secaoElement.classList.add('active');
    estadoDocente.secaoAtual = secao;
    
    // Atualiza dados específicos da seção
    switch(secao) {
      case 'dashboard':
        atualizarEstatisticas();
        break;
      case 'atividades':
        renderizarAtividades();
        break;
      case 'entrevistas':
        renderizarEntrevistas();
        break;
      case 'estudantes':
        renderizarEstudantes();
        break;
      case 'relatorios':
        atualizarRelatorios();
        break;
    }
  }
}

// Atualizar estatísticas gerais
function atualizarEstatisticas() {
  const totalEstudantes = estadoDocente.estudantes.length;
  const totalAtividades = estadoDocente.atividades.length;
  const atividadesConcluidas = estadoDocente.estudantes.reduce(
    (total, est) => total + est.atividadesConcluidas, 0
  );
  const entrevistasRealizadas = estadoDocente.entrevistas.length * 5; // Simulação
  
  const taxaConclusao = totalAtividades > 0 ? 
    Math.round((atividadesConcluidas / (totalEstudantes * totalAtividades)) * 100) : 0;

  // Atualizar elementos DOM
  document.getElementById('total-estudantes').textContent = totalEstudantes;
  document.getElementById('total-atividades-cadastradas').textContent = totalAtividades;
  document.getElementById('atividades-concluidas-total').textContent = atividadesConcluidas;
  document.getElementById('taxa-conclusao').textContent = taxaConclusao + '%';
  document.getElementById('entrevistas-realizadas').textContent = entrevistasRealizadas;

  // Atualizar status dos estudantes
  const estudantesExcelente = estadoDocente.estudantes.filter(e => e.statusPsicologico >= 80).length;
  const estudantesBom = estadoDocente.estudantes.filter(e => e.statusPsicologico >= 60 && e.statusPsicologico < 80).length;
  const estudantesAtencao = estadoDocente.estudantes.filter(e => e.statusPsicologico < 60).length;

  document.getElementById('estudantes-excelente').textContent = estudantesExcelente;
  document.getElementById('estudantes-bom').textContent = estudantesBom;
  document.getElementById('estudantes-atencao').textContent = estudantesAtencao;
}

// Gerenciamento de Atividades
function abrirModalAtividade(atividade = null) {
  const modal = document.getElementById('modal-atividade');
  const form = document.getElementById('form-atividade');
  
  if (atividade) {
    // Editando atividade existente
    estadoDocente.editandoAtividade = atividade;
    document.getElementById('modal-atividade-titulo').textContent = 'Editar Atividade';
    document.getElementById('atividade-titulo').value = atividade.titulo;
    document.getElementById('atividade-disciplina').value = atividade.disciplina;
    document.getElementById('atividade-dificuldade').value = atividade.dificuldade;
    document.getElementById('atividade-tempo').value = atividade.tempo;
    document.getElementById('atividade-descricao').value = atividade.descricao;
  } else {
    // Nova atividade
    estadoDocente.editandoAtividade = null;
    document.getElementById('modal-atividade-titulo').textContent = 'Nova Atividade';
    form.reset();
  }
  
  modal.style.display = 'block';
}

function salvarAtividade(event) {
  event.preventDefault();
  
  const titulo = document.getElementById('atividade-titulo').value;
  const disciplina = document.getElementById('atividade-disciplina').value;
  const dificuldade = document.getElementById('atividade-dificuldade').value;
  const tempo = parseInt(document.getElementById('atividade-tempo').value);
  const descricao = document.getElementById('atividade-descricao').value;
  
  const atividadeData = {
    titulo,
    disciplina,
    dificuldade,
    tempo,
    descricao,
    criadaEm: new Date()
  };
  
  if (estadoDocente.editandoAtividade) {
    // Editando atividade existente
    const index = estadoDocente.atividades.findIndex(
      a => a.id === estadoDocente.editandoAtividade.id
    );
    if (index !== -1) {
      estadoDocente.atividades[index] = {
        ...estadoDocente.editandoAtividade,
        ...atividadeData
      };
      mostrarNotificacao('Atividade atualizada com sucesso!', 'sucesso');
    }
  } else {
    // Nova atividade
    const novaAtividade = {
      id: Date.now(),
      ...atividadeData
    };
    estadoDocente.atividades.push(novaAtividade);
    mostrarNotificacao('Atividade criada com sucesso!', 'sucesso');
  }
  
  fecharModal('modal-atividade');
  renderizarAtividades();
  atualizarEstatisticas();
  
  // Sincronizar com dashboard do estudante
  sincronizarComDashboardEstudante();
}

function renderizarAtividades() {
  const tbody = document.getElementById('tabela-atividades');
  
  if (estadoDocente.atividades.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <div class="empty-state-icon">📝</div>
          <h3>Nenhuma atividade cadastrada</h3>
          <p>Comece criando sua primeira atividade!</p>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = estadoDocente.atividades.map(atividade => `
    <tr>
      <td><strong>${atividade.titulo}</strong></td>
      <td>${disciplinas[atividade.disciplina]}</td>
      <td><span class="dificuldade-badge dificuldade-${atividade.dificuldade}">${dificuldades[atividade.dificuldade]}</span></td>
      <td>${atividade.tempo} min</td>
      <td>${formatarData(atividade.criadaEm)}</td>
      <td>
        <button class="edit-btn" onclick="abrirModalAtividade(${JSON.stringify(atividade).replace(/"/g, '&quot;')})">Editar</button>
        <button class="delete-btn" onclick="excluirAtividade(${atividade.id})">Excluir</button>
      </td>
    </tr>
  `).join('');
}

function excluirAtividade(id) {
  if (confirm('Tem certeza que deseja excluir esta atividade?')) {
    estadoDocente.atividades = estadoDocente.atividades.filter(a => a.id !== id);
    renderizarAtividades();
    atualizarEstatisticas();
    mostrarNotificacao('Atividade excluída com sucesso!', 'sucesso');
    sincronizarComDashboardEstudante();
  }
}

function filtrarAtividades() {
  const disciplina = document.getElementById('filtro-disciplina').value;
  const dificuldade = document.getElementById('filtro-dificuldade').value;
  
  let atividadesFiltradas = estadoDocente.atividades;
  
  if (disciplina !== 'todas') {
    atividadesFiltradas = atividadesFiltradas.filter(a => a.disciplina === disciplina);
  }
  
  if (dificuldade !== 'todas') {
    atividadesFiltradas = atividadesFiltradas.filter(a => a.dificuldade === dificuldade);
  }
  
  renderizarAtividadesFiltradas(atividadesFiltradas);
}

function buscarAtividades() {
  const termo = document.getElementById('busca-atividade').value.toLowerCase();
  const atividadesFiltradas = estadoDocente.atividades.filter(a => 
    a.titulo.toLowerCase().includes(termo) || 
    a.descricao.toLowerCase().includes(termo)
  );
  
  renderizarAtividadesFiltradas(atividadesFiltradas);
}

function renderizarAtividadesFiltradas(atividades) {
  const tbody = document.getElementById('tabela-atividades');
  
  if (atividades.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>Nenhuma atividade encontrada</h3>
          <p>Tente ajustar os filtros de busca.</p>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = atividades.map(atividade => `
    <tr>
      <td><strong>${atividade.titulo}</strong></td>
      <td>${disciplinas[atividade.disciplina]}</td>
      <td><span class="dificuldade-badge dificuldade-${atividade.dificuldade}">${dificuldades[atividade.dificuldade]}</span></td>
      <td>${atividade.tempo} min</td>
      <td>${formatarData(atividade.criadaEm)}</td>
      <td>
        <button class="edit-btn" onclick="abrirModalAtividade(${JSON.stringify(atividade).replace(/"/g, '&quot;')})">Editar</button>
        <button class="delete-btn" onclick="excluirAtividade(${atividade.id})">Excluir</button>
      </td>
    </tr>
  `).join('');
}

// Gerenciamento de Entrevistas
function abrirModalEntrevista(entrevista = null) {
  const modal = document.getElementById('modal-entrevista');
  const form = document.getElementById('form-entrevista');
  
  if (entrevista) {
    // Editando entrevista existente
    estadoDocente.editandoEntrevista = entrevista;
    document.getElementById('modal-entrevista-titulo').textContent = 'Editar Pergunta';
    document.getElementById('entrevista-tipo').value = entrevista.tipo;
    document.getElementById('entrevista-pergunta').value = entrevista.pergunta;
  } else {
    // Nova entrevista
    estadoDocente.editandoEntrevista = null;
    document.getElementById('modal-entrevista-titulo').textContent = 'Nova Pergunta';
    form.reset();
  }
  
  modal.style.display = 'block';
}

function salvarEntrevista(event) {
  event.preventDefault();
  
  const tipo = document.getElementById('entrevista-tipo').value;
  const pergunta = document.getElementById('entrevista-pergunta').value;
  
  const entrevistaData = {
    tipo,
    pergunta,
    criadaEm: new Date()
  };
  
  if (estadoDocente.editandoEntrevista) {
    // Editando entrevista existente
    const index = estadoDocente.entrevistas.findIndex(
      e => e.id === estadoDocente.editandoEntrevista.id
    );
    if (index !== -1) {
      estadoDocente.entrevistas[index] = {
        ...estadoDocente.editandoEntrevista,
        ...entrevistaData
      };
      mostrarNotificacao('Pergunta atualizada com sucesso!', 'sucesso');
    }
  } else {
    // Nova entrevista
    const novaEntrevista = {
      id: Date.now(),
      ...entrevistaData
    };
    estadoDocente.entrevistas.push(novaEntrevista);
    mostrarNotificacao('Pergunta criada com sucesso!', 'sucesso');
  }
  
  fecharModal('modal-entrevista');
  renderizarEntrevistas();
  atualizarEstatisticas();
  sincronizarComDashboardEstudante();
}

function renderizarEntrevistas() {
  const tbody = document.getElementById('tabela-entrevistas');
  
function renderizarEntrevistas() {
  const tbody = document.getElementById('tabela-entrevistas');
  
  // Atualizar contadores por tipo
  const psicologicas = estadoDocente.entrevistas.filter(e => e.tipo === 'psicologica').length;
  const academicas = estadoDocente.entrevistas.filter(e => e.tipo === 'academica').length;
  
  document.getElementById('count-psicologica').textContent = psicologicas;
  document.getElementById('count-academica').textContent = academicas;
  
  if (estadoDocente.entrevistas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">
          <div class="empty-state-icon">💬</div>
          <h3>Nenhuma pergunta cadastrada</h3>
          <p>Comece criando sua primeira pergunta de entrevista!</p>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = estadoDocente.entrevistas.map(entrevista => `
    <tr>
      <td><strong>${entrevista.pergunta}</strong></td>
      <td><span class="tipo-badge tipo-${entrevista.tipo}">${entrevista.tipo === 'psicologica' ? 'Psicológica' : 'Acadêmica'}</span></td>
      <td>${formatarData(entrevista.criadaEm)}</td>
      <td>
        <button class="edit-btn" onclick="abrirModalEntrevista(${JSON.stringify(entrevista).replace(/"/g, '&quot;')})">Editar</button>
        <button class="delete-btn" onclick="excluirEntrevista(${entrevista.id})">Excluir</button>
      </td>
    </tr>
  `).join('');
}

function excluirEntrevista(id) {
  if (confirm('Tem certeza que deseja excluir esta pergunta?')) {
    estadoDocente.entrevistas = estadoDocente.entrevistas.filter(e => e.id !== id);
    renderizarEntrevistas();
    atualizarEstatisticas();
    mostrarNotificacao('Pergunta excluída com sucesso!', 'sucesso');
    sincronizarComDashboardEstudante();
  }
}

function mostrarPerguntas(tipo) {
  const perguntasFiltradas = estadoDocente.entrevistas.filter(e => e.tipo === tipo);
  renderizarEntrevistasFiltradas(perguntasFiltradas);
  mostrarNotificacao(`Mostrando ${perguntasFiltradas.length} perguntas ${tipo}s`, 'info');
}

function renderizarEntrevistasFiltradas(entrevistas) {
  const tbody = document.getElementById('tabela-entrevistas');
  
  if (entrevistas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>Nenhuma pergunta deste tipo encontrada</h3>
          <p>Crie novas perguntas para este tipo de entrevista.</p>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = entrevistas.map(entrevista => `
    <tr>
      <td><strong>${entrevista.pergunta}</strong></td>
      <td><span class="tipo-badge tipo-${entrevista.tipo}">${entrevista.tipo === 'psicologica' ? 'Psicológica' : 'Acadêmica'}</span></td>
      <td>${formatarData(entrevista.criadaEm)}</td>
      <td>
        <button class="edit-btn" onclick="abrirModalEntrevista(${JSON.stringify(entrevista).replace(/"/g, '&quot;')})">Editar</button>
        <button class="delete-btn" onclick="excluirEntrevista(${entrevista.id})">Excluir</button>
      </td>
    </tr>
  `).join('');
}

// Gerenciamento de Estudantes
function renderizarEstudantes() {
  const grid = document.getElementById('grid-estudantes');
  
  if (estadoDocente.estudantes.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">👥</div>
        <h3>Nenhum estudante registrado</h3>
        <p>Os estudantes aparecerão aqui conforme utilizarem o sistema.</p>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = estadoDocente.estudantes.map(estudante => {
    const statusClass = getStatusClass(estudante.statusPsicologico);
    const statusText = getStatusText(estudante.statusPsicologico);
    const totalAtividades = estudante.atividadesConcluidas + estudante.atividadesErradas;
    const taxaSucesso = totalAtividades > 0 ? 
      Math.round((estudante.atividadesConcluidas / totalAtividades) * 100) : 0;
    
    return `
      <div class="student-card">
        <h4>${estudante.nome}</h4>
        <div class="student-stats">
          <div class="student-stat">
            <span class="stat-label">Concluídas</span>
            <span class="stat-value">${estudante.atividadesConcluidas}</span>
          </div>
          <div class="student-stat">
            <span class="stat-label">Taxa Sucesso</span>
            <span class="stat-value">${taxaSucesso}%</span>
          </div>
          <div class="student-stat">
            <span class="stat-label">Bem-estar</span>
            <span class="stat-value">${estudante.statusPsicologico}%</span>
          </div>
        </div>
        <div class="student-status ${statusClass}">${statusText}</div>
        <small style="color: #6c757d; margin-top: 10px; display: block;">
          Último acesso: ${formatarData(estudante.ultimoAcesso)}
        </small>
      </div>
    `;
  }).join('');
}

function getStatusClass(status) {
  if (status >= 80) return 'excelente';
  if (status >= 60) return 'bom';
  return 'atencao';
}

function getStatusText(status) {
  if (status >= 80) return 'Excelente';
  if (status >= 60) return 'Bom';
  return 'Precisa Atenção';
}

// Relatórios
function atualizarRelatorios() {
  const totalAtividades = estadoDocente.estudantes.reduce(
    (total, est) => total + est.atividadesConcluidas + est.atividadesErradas, 0
  );
  const atividadesConcluidas = estadoDocente.estudantes.reduce(
    (total, est) => total + est.atividadesConcluidas, 0
  );
  
  const taxaSucesso = totalAtividades > 0 ? 
    Math.round((atividadesConcluidas / totalAtividades) * 100) : 0;
  
  const tempoMedio = estadoDocente.atividades.length > 0 ?
    Math.round(estadoDocente.atividades.reduce((total, a) => total + a.tempo, 0) / estadoDocente.atividades.length) : 0;
  
  const statusMedio = estadoDocente.estudantes.length > 0 ?
    Math.round(estadoDocente.estudantes.reduce((total, e) => total + e.statusPsicologico, 0) / estadoDocente.estudantes.length) : 0;
  
  document.getElementById('taxa-sucesso').textContent = taxaSucesso + '%';
  document.getElementById('tempo-medio').textContent = tempoMedio + ' min';
  document.getElementById('status-medio').textContent = getStatusText(statusMedio);
  
  // Atualizar barra de bem-estar
  const wellbeingBar = document.getElementById('wellbeing-progress');
  setTimeout(() => {
    wellbeingBar.style.width = statusMedio + '%';
  }, 500);
}

function exportarRelatorio() {
  const relatorio = {
    data: new Date().toISOString(),
    professor: estadoDocente.professorNome,
    totalEstudantes: estadoDocente.estudantes.length,
    totalAtividades: estadoDocente.atividades.length,
    totalEntrevistas: estadoDocente.entrevistas.length,
    estudantes: estadoDocente.estudantes.map(e => ({
      nome: e.nome,
      atividadesConcluidas: e.atividadesConcluidas,
      atividadesErradas: e.atividadesErradas,
      statusPsicologico: e.statusPsicologico
    }))
  };
  
  const dataStr = JSON.stringify(relatorio, null, 2);
  const blob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `relatorio-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  mostrarNotificacao('Relatório exportado com sucesso!', 'sucesso');
}

// Sincronização com dashboard do estudante
function sincronizarComDashboardEstudante() {
  // Simula a sincronização com o dashboard do estudante
  // Em um ambiente real, isso seria uma chamada à API
  const dadosParaEstudante = {
    atividades: estadoDocente.atividades.map(a => ({
      nome: a.titulo,
      disciplina: disciplinas[a.disciplina],
      dificuldade: a.dificuldade,
      tempo: a.tempo,
      descricao: a.descricao
    })),
    entrevistas: estadoDocente.entrevistas.map(e => ({
      nome: `${e.tipo === 'psicologica' ? 'Avaliação de Bem-estar' : 'Orientação Acadêmica'}`,
      tipo: e.tipo,
      pergunta: e.pergunta
    }))
  };
  
  // Salva no localStorage para demonstração
  localStorage.setItem('atividadesDisponiveis', JSON.stringify(dadosParaEstudante.atividades));
  localStorage.setItem('entrevistasDisponiveis', JSON.stringify(dadosParaEstudante.entrevistas));
  
  console.log('Dados sincronizados com dashboard do estudante:', dadosParaEstudante);
}

// Utilitários
function formatarData(data) {
  return new Date(data).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function fecharModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.style.display = 'none';
  
  // Limpar dados de edição
  if (modalId === 'modal-atividade') {
    estadoDocente.editandoAtividade = null;
  } else if (modalId === 'modal-entrevista') {
    estadoDocente.editandoEntrevista = null;
  }
}

function mostrarNotificacao(mensagem, tipo = 'info') {
  const notificacao = document.getElementById('notificacao-docente');
  
  // Remove classes antigas
  notificacao.classList.remove('sucesso', 'erro', 'info', 'show');
  
  // Define conteúdo e tipo
  notificacao.textContent = mensagem;
  notificacao.classList.add(tipo);
  
  // Mostra a notificação
  setTimeout(() => {
    notificacao.classList.add('show');
  }, 100);
  
  // Remove após 4 segundos
  setTimeout(() => {
    notificacao.classList.remove('show');
  }, 4000);
}

function atualizarDados() {
  mostrarNotificacao('Atualizando dados...', 'info');
  
  // Simula atualização de dados
  setTimeout(() => {
    atualizarEstatisticas();
    renderizarAtividades();
    renderizarEntrevistas();
    renderizarEstudantes();
    mostrarNotificacao('Dados atualizados com sucesso!', 'sucesso');
  }, 1500);
}

function logout() {
  if (confirm('Tem certeza que deseja sair?')) {
    mostrarNotificacao('Logout realizado com sucesso!', 'sucesso');
    // Em um ambiente real, redirecionaria para página de login
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
}

// Carregar dados salvos (simulação)
function carregarDados() {
  const dadosSalvos = localStorage.getItem('estadoDocente');
  if (dadosSalvos) {
    try {
      const dados = JSON.parse(dadosSalvos);
      // Mesclar com estado atual, mantendo estrutura
      if (dados.atividades) {
        estadoDocente.atividades = dados.atividades.map(a => ({
          ...a,
          criadaEm: new Date(a.criadaEm)
        }));
      }
      if (dados.entrevistas) {
        estadoDocente.entrevistas = dados.entrevistas.map(e => ({
          ...e,
          criadaEm: new Date(e.criadaEm)
        }));
      }
      console.log('Dados carregados do localStorage');
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }
}

// Salvar dados periodicamente
function salvarDados() {
  try {
    localStorage.setItem('estadoDocente', JSON.stringify(estadoDocente));
    console.log('Dados salvos no localStorage');
  } catch (error) {
    console.error('Erro ao salvar dados:', error);
  }
}

// Event Listeners
document.addEventListener('click', function(event) {
  // Fechar modais clicando fora
  if (event.target.classList.contains('modal')) {
    const modalId = event.target.id;
    fecharModal(modalId);
  }
});

document.addEventListener('keydown', function(event) {
  // Fechar modais com ESC
  if (event.key === 'Escape') {
    const modals = document.querySelectorAll('.modal[style*="block"]');
    modals.forEach(modal => {
      fecharModal(modal.id);
    });
  }
});

// Responsividade - Mobile Menu
function adicionarMobileMenu() {
  const header = document.querySelector('.header-content');
  const sidebar = document.querySelector('.sidebar');
  
  // Adicionar botão de menu mobile
  const menuBtn = document.createElement('button');
  menuBtn.className = 'mobile-menu-btn';
  menuBtn.innerHTML = '☰';
  menuBtn.onclick = () => {
    sidebar.classList.toggle('mobile-open');
  };
  
  header.insertBefore(menuBtn, header.firstChild);
  
  // Fechar sidebar quando clicar em um item no mobile
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        sidebar.classList.remove('mobile-open');
      }
    });
  });
}

// Redimensionamento da janela
window.addEventListener('resize', function() {
  if (window.innerWidth > 768) {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.remove('mobile-open');
  }
});

// Auto-save a cada 30 segundos
setInterval(salvarDados, 30000);

// Salvar dados antes de fechar a página
window.addEventListener('beforeunload', salvarDados);

// Simulação de dados em tempo real
setInterval(() => {
  // Simula pequenas mudanças nos dados dos estudantes
  estadoDocente.estudantes.forEach(estudante => {
    const variacao = Math.random() * 2 - 1; // -1 a +1
    estudante.statusPsicologico = Math.max(0, Math.min(100, 
      estudante.statusPsicologico + variacao
    ));
  });
  
  if (estadoDocente.secaoAtual === 'dashboard') {
    atualizarEstatisticas();
  } else if (estadoDocente.secaoAtual === 'estudantes') {
    renderizarEstudantes();
  }
}, 60000); 
}
function fecharModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}