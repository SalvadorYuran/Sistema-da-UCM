// Estado global da aplicação
let estadoApp = {
  totalAtividades: 10,
  atividadesConcluidas: 6,
  atividadesErradas: 1,
  statusPsicologico: 75,
  atividadeAtual: null,
  entrevistaAtual: null,
  usuario: 'Estudante UCM'
};

// Função para alterar a cor da barra com base no progresso
function atualizarCorBarra(progresso, idBarra) {
  const barra = document.getElementById(idBarra);
  
  if (!barra) return;
  
  // Remove todas as classes de cor
  barra.classList.remove('red', 'yellow', 'green');
  
  // Define a cor com base no progresso
  if (progresso <= 35) {
    barra.classList.add('red');
  } else if (progresso <= 70) {
    barra.classList.add('yellow');
  } else {
    barra.classList.add('green');
  }

  // Anima a largura da barra com delay para efeito visual
  setTimeout(() => {
    barra.style.width = progresso + '%';
  }, 300);
}

// Função para calcular estatísticas
function calcularEstatisticas() {
  const total = estadoApp.totalAtividades;
  const concluidas = estadoApp.atividadesConcluidas;
  const erradas = estadoApp.atividadesErradas;
  const pendentes = total - concluidas - erradas;

  return {
    concluidas: Math.round((concluidas / total) * 100),
    pendentes: Math.round((pendentes / total) * 100),
    erradas: Math.round((erradas / total) * 100),
    totalConcluidas: concluidas,
    totalPendentes: pendentes,
    totalErradas: erradas,
    total: total
  };
}

// Função para atualizar todas as estatísticas
function atualizarEstatisticas() {
  const stats = calcularEstatisticas();
  
  // Atualizar barras de progresso
  atualizarCorBarra(stats.concluidas, 'atividades-concluidas-barra');
  atualizarCorBarra(stats.pendentes, 'atividades-pendente-barra');
  atualizarCorBarra(stats.erradas, 'atividades-erradas-barra');
  atualizarCorBarra(estadoApp.statusPsicologico, 'status-psicologico-barra');

  // Atualizar valores numéricos
  document.getElementById('atividades-concluidas-num').textContent = `${stats.concluidas}%`;
  document.getElementById('atividades-pendente-num').textContent = `${stats.pendentes}%`;
  document.getElementById('atividades-erradas-num').textContent = `${stats.erradas}%`;
  document.getElementById('status-psicologico-num').textContent = `${estadoApp.statusPsicologico}%`;

  // Atualizar detalhes
  document.getElementById('atividades-concluidas-detalhes').textContent = 
    `${stats.totalConcluidas} de ${stats.total} atividades`;
  document.getElementById('atividades-pendente-detalhes').textContent = 
    `${stats.totalPendentes} de ${stats.total} atividades`;
  document.getElementById('atividades-erradas-detalhes').textContent = 
    `${stats.totalErradas} de ${stats.total} atividades`;

  // Atualizar status psicológico
  atualizarStatusPsicologico();
}

// Função para atualizar o texto do status psicológico
function atualizarStatusPsicologico() {
  const status = estadoApp.statusPsicologico;
  let texto, descricao;

  if (status <= 30) {
    texto = 'Preocupante';
    descricao = 'Considere conversar com um conselheiro';
  } else if (status <= 50) {
    texto = 'Baixo';
    descricao = 'Pode ser útil algumas técnicas de relaxamento';
  } else if (status <= 70) {
    texto = 'Normal';
    descricao = 'Estado emocional equilibrado';
  } else if (status <= 85) {
    texto = 'Bem';
    descricao = 'Você está se sentindo positivo';
  } else {
    texto = 'Excelente';
    descricao = 'Estado emocional muito positivo';
  }

  document.getElementById('status-psicologico-texto').textContent = texto;
  document.getElementById('status-descricao').textContent = descricao;
}

// Função para avaliar estado psicológico
function avaliarEstado(nivel) {
  // Remove classe active de todos os botões
  document.querySelectorAll('.btn-status').forEach(btn => {
    btn.classList.remove('active');
  });

  // Adiciona classe active ao botão clicado
  event.target.classList.add('active');

  // Atualiza o status baseado no nível
  switch(nivel) {
    case 'baixo':
      estadoApp.statusPsicologico = Math.max(20, estadoApp.statusPsicologico - 15);
      mostrarNotificacao('Estado registrado. Considere conversar com alguém se precisar.', 'info');
      break;
    case 'medio':
      estadoApp.statusPsicologico = 60;
      mostrarNotificacao('Estado registrado. Continue cuidando do seu bem-estar.', 'info');
      break;
    case 'alto':
      estadoApp.statusPsicologico = Math.min(95, estadoApp.statusPsicologico + 10);
      mostrarNotificacao('Que bom saber que você está bem!', 'sucesso');
      break;
  }

  // Atualiza a interface
  setTimeout(() => {
    atualizarEstatisticas();
  }, 500);
}

// Função para iniciar atividade
function iniciarAtividade(nome, dificuldade, tempo) {
  estadoApp.atividadeAtual = { nome, dificuldade, tempo };
  
  // Preenche o modal
  document.getElementById('modal-atividade-titulo').textContent = nome;
  document.getElementById('modal-atividade-descricao').textContent = 
    `Esta atividade testará seus conhecimentos em ${nome.toLowerCase()}. Leia com atenção e responda da melhor forma possível.`;
  document.getElementById('modal-atividade-dificuldade').textContent = 
    `Dificuldade: ${dificuldade.charAt(0).toUpperCase() + dificuldade.slice(1)}`;
  document.getElementById('modal-atividade-tempo').textContent = 
    `Tempo estimado: ${tempo} minutos`;

  // Mostra o modal
  document.getElementById('modal-atividade').style.display = 'block';
  
  mostrarNotificacao(`Iniciando atividade: ${nome}`, 'info');
}

// Função para completar atividade
function completarAtividade(sucesso) {
  if (!estadoApp.atividadeAtual) return;

  const nomeAtividade = estadoApp.atividadeAtual.nome;

  if (sucesso) {
    estadoApp.atividadesConcluidas++;
    mostrarNotificacao(`Parabéns! Atividade "${nomeAtividade}" concluída com sucesso!`, 'sucesso');
    // Pequeno boost no status psicológico
    estadoApp.statusPsicologico = Math.min(100, estadoApp.statusPsicologico + 5);
  } else {
    estadoApp.atividadesErradas++;
    mostrarNotificacao(`Atividade "${nomeAtividade}" marcada como erro. Continue praticando!`, 'erro');
    // Pequena redução no status psicológico
    estadoApp.statusPsicologico = Math.max(0, estadoApp.statusPsicologico - 3);
  }

  // Fecha o modal
  fecharModal('modal-atividade');
  
  // Atualiza as estatísticas
  setTimeout(() => {
    atualizarEstatisticas();
  }, 500);

  // Limpa a atividade atual
  estadoApp.atividadeAtual = null;
}

// Função para iniciar entrevista
function iniciarEntrevista(nome, tipo, tempo) {
  estadoApp.entrevistaAtual = { nome, tipo, tempo };
  
  // Preenche o modal
  document.getElementById('modal-entrevista-titulo').textContent = nome;
  
  let descricao;
  switch(tipo) {
    case 'psicologica':
      descricao = 'Esta entrevista visa avaliar seu bem-estar emocional e fornecer suporte quando necessário.';
      break;
    case 'academica':
      descricao = 'Esta entrevista focará em seu progresso acadêmico e orientações para melhorar seu desempenho.';
      break;
    default:
      descricao = 'Esta entrevista irá abordar aspectos importantes do seu desenvolvimento estudantil.';
  }
  
  document.getElementById('modal-entrevista-descricao').textContent = descricao;
  document.getElementById('modal-entrevista-tipo').textContent = 
    `Tipo: ${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`;
  document.getElementById('modal-entrevista-tempo').textContent = 
    `Tempo estimado: ${tempo} minutos`;

  // Mostra o modal
  document.getElementById('modal-entrevista').style.display = 'block';
  
  mostrarNotificacao(`Iniciando entrevista: ${nome}`, 'info');
}

// Função para completar entrevista
function completarEntrevista() {
  if (!estadoApp.entrevistaAtual) return;

  const nomeEntrevista = estadoApp.entrevistaAtual.nome;
  const tipo = estadoApp.entrevistaAtual.tipo;

  // Boost no status psicológico baseado no tipo de entrevista
  if (tipo === 'psicologica') {
    estadoApp.statusPsicologico = Math.min(100, estadoApp.statusPsicologico + 15);
  } else {
    estadoApp.statusPsicologico = Math.min(100, estadoApp.statusPsicologico + 10);
  }

  mostrarNotificacao(`Entrevista "${nomeEntrevista}" finalizada com sucesso!`, 'sucesso');

  // Fecha o modal
  fecharModal('modal-entrevista');
  
  // Atualiza as estatísticas
  setTimeout(() => {
    atualizarEstatisticas();
  }, 500);

  // Limpa a entrevista atual
  estadoApp.entrevistaAtual = null;
}

// Função para fechar modal
function fecharModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
  
  // Limpa dados temporários se necessário
  if (modalId === 'modal-atividade') {
    estadoApp.atividadeAtual = null;
  } else if (modalId === 'modal-entrevista') {
    estadoApp.entrevistaAtual = null;
  }
}

// Função para mostrar notificações
function mostrarNotificacao(mensagem, tipo = 'info') {
  const notificacao = document.getElementById('notificacao');
  
  // Remove classes antigas
  notificacao.classList.remove('sucesso', 'erro', 'info', 'show');
  
  // Define o conteúdo e tipo
  notificacao.textContent = mensagem;
  notificacao.classList.add(tipo);
  
  // Mostra a notificação
  setTimeout(() => {
    notificacao.classList.add('show');
  }, 100);
  
  // Remove a notificação após 4 segundos
  setTimeout(() => {
    notificacao.classList.remove('show');
  }, 4000);
}

// Função para adicionar efeitos de loading
function adicionarEfeitoLoading(elemento, duracao = 1000) {
  elemento.classList.add('loading');
  setTimeout(() => {
    elemento.classList.remove('loading');
  }, duracao);
}

// Função para simular dados dinâmicos (simulação de API)
function simularAtualizacaoDados() {
  // Simula pequenas variações nos dados
  const variacao = Math.random() * 2 - 1; // -1 a +1
  estadoApp.statusPsicologico = Math.max(0, Math.min(100, estadoApp.statusPsicologico + variacao));
  
  // Atualiza a interface
  atualizarEstatisticas();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
  // Inicializa o nome do usuário
  document.getElementById('user-name').textContent = estadoApp.usuario;
  
  // Adiciona efeitos de loading nas estatísticas
  document.querySelectorAll('.quadro').forEach((quadro, index) => {
    setTimeout(() => {
      adicionarEfeitoLoading(quadro);
    }, index * 200);
  });
  
  // Atualiza as estatísticas com delay para efeito visual
  setTimeout(() => {
    atualizarEstatisticas();
  }, 800);
  
  // Mostra notificação de boas-vindas
  setTimeout(() => {
    mostrarNotificacao(`Bem-vindo de volta, ${estadoApp.usuario}!`, 'sucesso');
  }, 1500);
});

// Event listener para fechar modal clicando fora dele
window.addEventListener('click', function(event) {
  const modalAtividade = document.getElementById('modal-atividade');
  const modalEntrevista = document.getElementById('modal-entrevista');
  
  if (event.target === modalAtividade) {
    fecharModal('modal-atividade');
  }
  if (event.target === modalEntrevista) {
    fecharModal('modal-entrevista');
  }
});

// Event listener para tecla ESC fechar modais
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    const modals = ['modal-atividade', 'modal-entrevista'];
    modals.forEach(modalId => {
      const modal = document.getElementById(modalId);
      if (modal.style.display === 'block') {
        fecharModal(modalId);
      }
    });
  }
});

// Função para salvar progresso (simulação de localStorage)
function salvarProgresso() {
  const dados = {
    estadoApp: estadoApp,
    timestamp: new Date().toISOString()
  };
  
  // Em um ambiente real, você salvaria no localStorage ou enviaria para uma API
  console.log('Progresso salvo:', dados);
  mostrarNotificacao('Progresso salvo automaticamente', 'info');
}

// Função para carregar progresso salvo
function carregarProgresso() {
  // Em um ambiente real, você carregaria do localStorage ou de uma API
  // Por ora, manteremos os dados padrão
  console.log('Progresso carregado');
}

// Auto-salva o progresso a cada 30 segundos
setInterval(salvarProgresso, 30000);

// Simula atualizações de dados a cada 2 minutos
setInterval(simularAtualizacaoDados, 120000);

// Função chamada quando a página é carregada (mantida para compatibilidade)
window.onload = function() {
  console.log('Dashboard carregado com sucesso');
  carregarProgresso();
};