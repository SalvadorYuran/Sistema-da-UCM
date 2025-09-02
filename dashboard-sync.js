// Script de sincronização entre os dashboards do docente e estudante
// Este arquivo deve ser incluído em ambos os dashboards

class DashboardSync {
  constructor() {
    this.storageKeys = {
      atividades: 'atividadesDisponiveis',
      entrevistas: 'entrevistasDisponiveis',
      estudantesData: 'estudantesProgresso',
      docenteData: 'estadoDocente'
    };
    
    this.initialize();
  }
  
  initialize() {
    // Verifica se estamos no dashboard do estudante ou docente
    this.isDashboardEstudante = document.getElementById('atividades-concluidas-barra') !== null;
    this.isDashboardDocente = document.getElementById('total-estudantes') !== null;
    
    if (this.isDashboardEstudante) {
      this.initializeStudentDashboard();
    } else if (this.isDashboardDocente) {
      this.initializeTeacherDashboard();
    }
    
    // Escuta mudanças no localStorage
    window.addEventListener('storage', (e) => this.handleStorageChange(e));
  }
  
  // Inicialização do Dashboard do Estudante
  initializeStudentDashboard() {
    // Carrega atividades criadas pelo docente
    this.loadActivitiesForStudent();
    
    // Carrega entrevistas criadas pelo docente
    this.loadInterviewsForStudent();
    
    // Atualiza atividades disponíveis na interface
    this.updateStudentActivities();
    
    // Monitora progresso do estudante
    this.monitorStudentProgress();
  }
  
  loadActivitiesForStudent() {
    const atividades = this.getStoredData(this.storageKeys.atividades);
    if (!atividades || atividades.length === 0) {
      // Se não há atividades do docente, usar as padrão
      return;
    }
    
    // Substitui as atividades padrão pelas criadas pelo docente
    if (typeof updateAvailableActivities === 'function') {
      updateAvailableActivities(atividades);
    }
  }
  
  loadInterviewsForStudent() {
    const entrevistas = this.getStoredData(this.storageKeys.entrevistas);
    if (!entrevistas || entrevistas.length === 0) {
      return;
    }
    
    // Atualiza entrevistas disponíveis
    if (typeof updateAvailableInterviews === 'function') {
      updateAvailableInterviews(entrevistas);
    }
  }
  
  updateStudentActivities() {
    const atividades = this.getStoredData(this.storageKeys.atividades) || [];
    
    if (atividades.length === 0) return;
    
    // Atualiza a seção de atividades no dashboard do estudante
    const atividadesGrid = document.querySelector('.atividades-grid');
    if (atividadesGrid) {
      atividadesGrid.innerHTML = this.generateActivityCards(atividades);
    }
  }
  
  generateActivityCards(atividades) {
    return atividades.map((atividade, index) => `
      <div class="atividade-card">
        <h3>${atividade.nome || atividade.titulo}</h3>
        <p>${atividade.descricao}</p>
        <div class="atividade-info">
          <span class="dificuldade dificuldade-${atividade.dificuldade}">${this.formatDifficulty(atividade.dificuldade)}</span>
          <span class="tempo">${atividade.tempo} min</span>
        </div>
        <button onclick="iniciarAtividade('${atividade.nome || atividade.titulo}', '${atividade.dificuldade}', ${atividade.tempo})" class="btn-atividade">
          Iniciar Atividade
        </button>
      </div>
    `).join('');
  }
  
  formatDifficulty(dificuldade) {
    const map = {
      'facil': 'Fácil',
      'medio': 'Médio', 
      'dificil': 'Difícil'
    };
    return map[dificuldade] || dificuldade;
  }
  
  monitorStudentProgress() {
    // Monitora mudanças no progresso do estudante
    const originalCompletarAtividade = window.completarAtividade;
    if (originalCompletarAtividade) {
      window.completarAtividade = (sucesso) => {
        // Chama a função original
        originalCompletarAtividade(sucesso);
        
        // Salva o progresso
        this.saveStudentProgress();
      };
    }
    
    const originalCompletarEntrevista = window.completarEntrevista;
    if (originalCompletarEntrevista) {
      window.completarEntrevista = () => {
        // Chama a função original
        originalCompletarEntrevista();
        
        // Salva o progresso
        this.saveStudentProgress();
      };
    }
  }
  
  saveStudentProgress() {
    if (!window.estadoApp) return;
    
    const estudanteData = {
      id: 'estudante_atual', // Em um sistema real, seria o ID do estudante logado
      nome: window.estadoApp.usuario,
      atividadesConcluidas: window.estadoApp.atividadesConcluidas,
      atividadesErradas: window.estadoApp.atividadesErradas,
      totalAtividades: window.estadoApp.totalAtividades,
      statusPsicologico: window.estadoApp.statusPsicologico,
      ultimoAcesso: new Date().toISOString(),
      timestamp: Date.now()
    };
    
    // Salva no localStorage
    const progressoExistente = this.getStoredData(this.storageKeys.estudantesData) || [];
    const index = progressoExistente.findIndex(e => e.id === estudanteData.id);
    
    if (index !== -1) {
      progressoExistente[index] = estudanteData;
    } else {
      progressoExistente.push(estudanteData);
    }
    
    this.setStoredData(this.storageKeys.estudantesData, progressoExistente);
    
    console.log('Progresso do estudante salvo:', estudanteData);
  }
  
  // Inicialização do Dashboard do Docente
  initializeTeacherDashboard() {
    // Carrega progresso dos estudantes
    this.loadStudentProgressForTeacher();
    
    // Monitora criação de novas atividades e entrevistas
    this.monitorTeacherActions();
  }
  
  loadStudentProgressForTeacher() {
    const progressoEstudantes = this.getStoredData(this.storageKeys.estudantesData);
    if (!progressoEstudantes || progressoEstudantes.length === 0) return;
    
    // Atualiza dados dos estudantes no estado do docente
    if (window.estadoDocente) {
      // Mescla dados existentes com dados do localStorage
      progressoEstudantes.forEach(estudanteData => {
        const index = window.estadoDocente.estudantes.findIndex(e => e.id === estudanteData.id);
        if (index !== -1) {
          // Atualiza estudante existente
          window.estadoDocente.estudantes[index] = {
            ...window.estadoDocente.estudantes[index],
            ...estudanteData,
            ultimoAcesso: new Date(estudanteData.ultimoAcesso)
          };
        } else {
          // Adiciona novo estudante
          window.estadoDocente.estudantes.push({
            ...estudanteData,
            ultimoAcesso: new Date(estudanteData.ultimoAcesso)
          });
        }
      });
      
      // Atualiza interface se estivermos na seção de estudantes
      if (window.estadoDocente.secaoAtual === 'estudantes') {
        if (typeof renderizarEstudantes === 'function') {
          renderizarEstudantes();
        }
      }
      
      // Atualiza estatísticas
      if (typeof atualizarEstatisticas === 'function') {
        atualizarEstatisticas();
      }
    }
  }
  
  monitorTeacherActions() {
    // Monitora salvamento de atividades
    const originalSalvarAtividade = window.salvarAtividade;
    if (originalSalvarAtividade) {
      window.salvarAtividade = (event) => {
        // Chama a função original
        originalSalvarAtividade(event);
        
        // Força sincronização
        setTimeout(() => {
          if (typeof sincronizarComDashboardEstudante === 'function') {
            sincronizarComDashboardEstudante();
          }
        }, 100);
      };
    }
    
    // Monitora salvamento de entrevistas
    const originalSalvarEntrevista = window.salvarEntrevista;
    if (originalSalvarEntrevista) {
      window.salvarEntrevista = (event) => {
        // Chama a função original
        originalSalvarEntrevista(event);
        
        // Força sincronização
        setTimeout(() => {
          if (typeof sincronizarComDashboardEstudante === 'function') {
            sincronizarComDashboardEstudante();
          }
        }, 100);
      };
    }
  }
  
  // Utilitários de armazenamento
  getStoredData(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Erro ao carregar dados de ${key}:`, error);
      return null;
    }
  }
  
  setStoredData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Erro ao salvar dados em ${key}:`, error);
      return false;
    }
  }
  
  // Handler para mudanças no localStorage
  handleStorageChange(event) {
    if (!event.key || !Object.values(this.storageKeys).includes(event.key)) {
      return;
    }
    
    console.log('Mudança detectada no storage:', event.key);
    
    if (this.isDashboardEstudante) {
      if (event.key === this.storageKeys.atividades) {
        this.loadActivitiesForStudent();
        this.updateStudentActivities();
      } else if (event.key === this.storageKeys.entrevistas) {
        this.loadInterviewsForStudent();
      }
    } else if (this.isDashboardDocente) {
      if (event.key === this.storageKeys.estudantesData) {
        this.loadStudentProgressForTeacher();
      }
    }
  }
  
  // Método para forçar sincronização
  forcSync() {
    if (this.isDashboardEstudante) {
      this.loadActivitiesForStudent();
      this.loadInterviewsForStudent();
      this.updateStudentActivities();
    } else if (this.isDashboardDocente) {
      this.loadStudentProgressForTeacher();
    }
  }
  
  // Limpar dados (útil para desenvolvimento/testes)
  clearAllData() {
    Object.values(this.storageKeys).forEach(key => {
      localStorage.removeItem(key);
    });
    console.log('Todos os dados de sincronização foram limpos');
  }
  
  // Status da sincronização
  getSyncStatus() {
    const status = {
      atividades: this.getStoredData(this.storageKeys.atividades)?.length || 0,
      entrevistas: this.getStoredData(this.storageKeys.entrevistas)?.length || 0,
      estudantes: this.getStoredData(this.storageKeys.estudantesData)?.length || 0,
      ultimaAtualizacao: new Date().toISOString()
    };
    
    console.log('Status da sincronização:', status);
    return status;
  }
}

// Funções de extensão para o dashboard do estudante
function updateAvailableActivities(atividades) {
  console.log('Atividades atualizadas pelo docente:', atividades);
  
  // Atualiza as atividades disponíveis
  window.atividadesDisponiveis = atividades;
  
  // Se existe uma função para renderizar atividades, chama ela
  if (typeof renderizarAtividadesDisponiveis === 'function') {
  // Se existe uma função para renderizar atividades, chama ela
  if (typeof renderizarAtividadesDisponiveis === 'function') {
    renderizarAtividadesDisponiveis();
  }
}

function updateAvailableInterviews(entrevistas) {
  console.log('Entrevistas atualizadas pelo docente:', entrevistas);
  
  // Atualiza as entrevistas disponíveis
  window.entrevistasDisponiveis = entrevistas;
  
  // Atualiza a interface de entrevistas
  const entrevistasGrid = document.querySelector('.entrevistas-grid');
  if (entrevistasGrid && entrevistas.length > 0) {
    entrevistasGrid.innerHTML = entrevistas.map((entrevista, index) => `
      <div class="entrevista-card">
        <h3>${entrevista.nome}</h3>
        <p>${entrevista.pergunta || 'Entrevista sobre aspectos importantes do desenvolvimento estudantil'}</p>
        <div class="entrevista-info">
          <span class="tipo">${entrevista.tipo === 'psicologica' ? 'Psicológica' : 'Acadêmica'}</span>
          <span class="tempo">20 min</span>
        </div>
        <button onclick="iniciarEntrevista('${entrevista.nome}', '${entrevista.tipo}', 20)" class="btn-entrevista">
          Iniciar Entrevista
        </button>
      </div>
    `).join('');
  }
}

// Função para renderizar atividades disponíveis no dashboard do estudante
function renderizarAtividadesDisponiveis() {
  const atividades = window.atividadesDisponiveis;
  if (!atividades || atividades.length === 0) return;
  
  const atividadesGrid = document.querySelector('.atividades-grid');
  if (atividadesGrid) {
    atividadesGrid.innerHTML = atividades.map(atividade => `
      <div class="atividade-card">
        <h3>${atividade.nome || atividade.titulo}</h3>
        <p>${atividade.descricao}</p>
        <div class="atividade-info">
          <span class="dificuldade dificuldade-${atividade.dificuldade}">
            ${atividade.dificuldade === 'facil' ? 'Fácil' : atividade.dificuldade === 'medio' ? 'Médio' : 'Difícil'}
          </span>
          <span class="tempo">${atividade.tempo} min</span>
        </div>
        <button onclick="iniciarAtividade('${atividade.nome || atividade.titulo}', '${atividade.dificuldade}', ${atividade.tempo})" class="btn-atividade">
          Iniciar Atividade
        </button>
      </div>
    `).join('');
  }
}

// Auto-inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
  // Pequeno delay para garantir que outras inicializações aconteçam primeiro
  setTimeout(() => {
    window.dashboardSync = new DashboardSync();
    
    // Adiciona controles de desenvolvedor no console
    window.syncDebug = {
      forcSync: () => window.dashboardSync.forcSync(),
      clearData: () => window.dashboardSync.clearAllData(),
      status: () => window.dashboardSync.getSyncStatus(),
      showData: (key) => {
        const keys = {
          'atividades': 'atividadesDisponiveis',
          'entrevistas': 'entrevistasDisponiveis', 
          'estudantes': 'estudantesProgresso',
          'docente': 'estadoDocente'
        };
        const data = window.dashboardSync.getStoredData(keys[key]);
        console.log(`Dados ${key}:`, data);
        return data;
      }
    };
    
    console.log('DashboardSync inicializado. Use window.syncDebug para debugar.');
  }, 500);
});

// Extensões específicas para cada dashboard

// === EXTENSÕES PARA DASHBOARD DO ESTUDANTE ===
if (typeof window !== 'undefined' && document.getElementById('atividades-concluidas-barra')) {
  // Estendemos o dashboard do estudante
  
  // Override da função de completar atividade para salvar progresso
  document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
      if (window.estadoApp && window.dashboardSync) {
        // Monitora mudanças no estado da aplicação
        const originalAtualizarEstatisticas = window.atualizarEstatisticas;
        if (originalAtualizarEstatisticas) {
          window.atualizarEstatisticas = function() {
            originalAtualizarEstatisticas();
            // Salva progresso após atualizar estatísticas
            window.dashboardSync.saveStudentProgress();
          };
        }
        
        // Carrega atividades do docente na inicialização
        window.dashboardSync.loadActivitiesForStudent();
        window.dashboardSync.updateStudentActivities();
      }
    }, 1000);
  });
}

// === EXTENSÕES PARA DASHBOARD DO DOCENTE ===
if (typeof window !== 'undefined' && document.getElementById('total-estudantes')) {
  // Estendemos o dashboard do docente
  
  document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
      if (window.estadoDocente && window.dashboardSync) {
        // Carrega progresso dos estudantes na inicialização
        window.dashboardSync.loadStudentProgressForTeacher();
        
        // Adiciona botão de sincronização manual na interface
        const sectionHeader = document.querySelector('.section-header');
        if (sectionHeader && !document.getElementById('btn-sync-manual')) {
          const syncButton = document.createElement('button');
          syncButton.id = 'btn-sync-manual';
          syncButton.className = 'btn-secondary';
          syncButton.innerHTML = '🔄 Sincronizar';
          syncButton.onclick = () => {
            window.dashboardSync.forcSync();
            if (typeof mostrarNotificacao === 'function') {
              mostrarNotificacao('Sincronização forçada realizada!', 'info');
            }
          };
          sectionHeader.appendChild(syncButton);
        }
      }
    }, 1000);
  });
  
  // Função para mostrar status de sincronização
  window.mostrarStatusSincronizacao = function() {
    if (!window.dashboardSync) return;
    
    const status = window.dashboardSync.getSyncStatus();
    const statusText = `
      Sincronização Ativa:
      • ${status.atividades} atividades sincronizadas
      • ${status.entrevistas} entrevistas sincronizadas  
      • ${status.estudantes} estudantes conectados
      • Última atualização: ${new Date(status.ultimaAtualizacao).toLocaleString('pt-BR')}
    `;
    
    if (typeof mostrarNotificacao === 'function') {
      mostrarNotificacao('Status exibido no console', 'info');
    }
    console.log(statusText);
    alert(statusText);
  };
}

// Função global para testar conectividade
window.testarSincronizacao = function() {
  if (!window.dashboardSync) {
    console.error('DashboardSync não está inicializado');
    return false;
  }
  
  // Teste de escrita e leitura
  const testData = { teste: true, timestamp: Date.now() };
  const success = window.dashboardSync.setStoredData('teste_sync', testData);
  
  if (success) {
    const readData = window.dashboardSync.getStoredData('teste_sync');
    const isValid = readData && readData.teste === true;
    
    // Limpa dados de teste
    localStorage.removeItem('teste_sync');
    
    if (isValid) {
      console.log('✅ Sincronização funcionando corretamente');
      return true;
    }
  }
  
  console.error('❌ Problemas na sincronização detectados');
  return false;
};

// Monitoramento de performance
window.dashboardSyncStats = {
  startTime: Date.now(),
  operations: 0,
  
  logOperation: function(operation) {
    this.operations++;
    console.log(`[DashboardSync] ${operation} - Operação #${this.operations}`);
  },
  
  getUptime: function() {
    return Math.round((Date.now() - this.startTime) / 1000);
  },
  
  getStats: function() {
    return {
      uptime: this.getUptime() + 's',
      operations: this.operations,
      avgOpsPerMinute: Math.round((this.operations / this.getUptime()) * 60)
    };
  }
};

// Funcionalidades avançadas de sincronização

// Sincronização em tempo real (polling)
class RealtimeSync {
  constructor(dashboardSync, interval = 30000) {
    this.dashboardSync = dashboardSync;
    this.interval = interval;
    this.polling = false;
    this.lastSync = Date.now();
  }
  
  start() {
    if (this.polling) return;
    
    this.polling = true;
    this.syncInterval = setInterval(() => {
      this.checkForUpdates();
    }, this.interval);
    
    console.log(`[RealtimeSync] Iniciado com intervalo de ${this.interval/1000}s`);
  }
  
  stop() {
    if (!this.polling) return;
    
    clearInterval(this.syncInterval);
    this.polling = false;
    console.log('[RealtimeSync] Parado');
  }
  
  checkForUpdates() {
    const currentTime = Date.now();
    let hasUpdates = false;
    
    // Verifica timestamps dos dados
    Object.values(this.dashboardSync.storageKeys).forEach(key => {
      const data = this.dashboardSync.getStoredData(key);
      if (data && data.timestamp && data.timestamp > this.lastSync) {
        hasUpdates = true;
      }
    });
    
    if (hasUpdates) {
      console.log('[RealtimeSync] Atualizações detectadas, forçando sincronização...');
      this.dashboardSync.forcSync();
      this.lastSync = currentTime;
    }
  }
}

// Inicializa sincronização em tempo real se disponível
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(() => {
    if (window.dashboardSync) {
      window.realtimeSync = new RealtimeSync(window.dashboardSync);
      
      // Inicia sincronização automática apenas se não estivermos em desenvolvimento
      if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        window.realtimeSync.start();
      }
      
      // Controles no console
      window.syncControls = {
        startRealtime: () => window.realtimeSync.start(),
        stopRealtime: () => window.realtimeSync.stop(),
        status: () => window.dashboardSyncStats.getStats()
      };
      
      console.log('RealtimeSync disponível. Use window.syncControls para controlar.');
    }
  }, 1500);
});

// Exporta para uso global
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DashboardSync, RealtimeSync };
}
}