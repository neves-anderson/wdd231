document.addEventListener('DOMContentLoaded', () => {
  iniciarRecursosGlobais();
  iniciarCarrossel();
  iniciarBoletimEModal();
  preencherEmailDaUrl();
  carregarFilmes();
});

/**
 * Carrega dados/filmes.json e renderiza os cartões conforme a página atual
 */
async function carregarFilmes() {
  const elementoPagina = document.body.dataset.pagina;
  const gradeLancamentos = document.getElementById('grade-lancamentos');
  const gradeDestaques = document.getElementById('grade-destaques');

  if (!gradeLancamentos && !gradeDestaques) return;

  try {
    const resposta = await fetch('dados/filmes.json');
    if (!resposta.ok) {
      throw new Error(`Erro ao carregar dados/filmes.json: ${resposta.status}`);
    }

    const filmes = await resposta.json();

    // 1. Página inicial: alterna aleatoriamente entre lançamentos e destaques
    if (elementoPagina === 'inicio' && gradeLancamentos) {
      const elegiveis = filmes.filter(
        (filme) => filme.categoria === 'lancamentos' || filme.categoria === 'destaques'
      );
      const embaralhados = embaralharArray(elegiveis);
      renderizarGradeFilmes(gradeLancamentos, embaralhados.slice(0, 8));
    }

    // 2. Página de lançamentos: apenas categoria "lancamentos"
    if (elementoPagina === 'lancamentos' && gradeLancamentos) {
      const lancamentos = filmes.filter((filme) => filme.categoria === 'lancamentos');
      renderizarGradeFilmes(gradeLancamentos, lancamentos);

      const contadorTotal = document.querySelector('.total-catalogo');
      if (contadorTotal) {
        contadorTotal.textContent = `${String(lancamentos.length).padStart(2, '0')} histórias selecionadas`;
      }
    }

    // 3. Página de destaques: apenas categoria "destaques"
    if (elementoPagina === 'destaques' && gradeDestaques) {
      const destaques = filmes.filter((filme) => filme.categoria === 'destaques');
      renderizarGradeFilmes(gradeDestaques, destaques);

      const contadorDestaques = document.getElementById('contador-destaques');
      if (contadorDestaques) {
        contadorDestaques.textContent = `${destaques.length} filmes em destaque`;
      }
    }
  } catch (erro) {
    console.error('Falha ao carregar ou renderizar os filmes:', erro);
    if (gradeLancamentos) {
      renderizarAviso(gradeLancamentos, 'Não foi possível carregar os filmes no momento.');
    }
    if (gradeDestaques) {
      renderizarAviso(gradeDestaques, 'Não foi possível carregar os destaques no momento.');
    }
  }
}

/**
 * Exibe uma mensagem de aviso em um contêiner usando nós de texto
 */
function renderizarAviso(container, mensagem) {
  if (!container) return;
  container.replaceChildren();

  const aviso = document.createElement('p');
  aviso.className = 'aviso-editorial';
  aviso.textContent = mensagem;
  container.appendChild(aviso);
}

/**
 * Renderiza os cartões de filme no contêiner indicado usando APIs do DOM
 */
function renderizarGradeFilmes(container, listaFilmes) {
  if (!container) return;
  container.replaceChildren();

  if (!listaFilmes || listaFilmes.length === 0) {
    renderizarAviso(container, 'Nenhum filme encontrado nesta seleção.');
    return;
  }

  listaFilmes.forEach((filme) => {
    const cartao = document.createElement('article');
    cartao.className = 'cartao-filme';

    const divCartaz = document.createElement('div');
    divCartaz.className = 'cartaz-filme';

    const img = document.createElement('img');
    img.src = filme.poster;
    img.alt = `Pôster do filme ${filme.titulo}`;
    img.className = 'imagem-cartaz';
    img.width = 300;
    img.height = 450;
    img.loading = 'lazy';

    if (filme.streamer) {
      const link = document.createElement('a');
      link.href = filme.streamer;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'link-cartaz';
      link.setAttribute('aria-label', `Assistir ${filme.titulo}`);
      link.appendChild(img);
      divCartaz.appendChild(link);
    } else {
      divCartaz.appendChild(img);
    }

    const divInfo = document.createElement('div');
    divInfo.className = 'info-filme';

    const divMeta = document.createElement('div');
    divMeta.className = 'meta-filme';

    const spanGenero = document.createElement('span');
    spanGenero.className = 'genero-filme';
    spanGenero.textContent = filme.genero;

    const spanAno = document.createElement('span');
    spanAno.className = 'ano-filme';
    spanAno.textContent = String(filme.ano);

    divMeta.append(spanGenero, spanAno);

    const h3 = document.createElement('h3');
    h3.className = 'titulo-filme-card';
    h3.textContent = filme.titulo;

    const pSinopse = document.createElement('p');
    pSinopse.className = 'sinopse-filme';
    pSinopse.textContent = filme.sinopse;

    divInfo.append(divMeta, h3, pSinopse);

    if (filme.diretor) {
      const pDiretor = document.createElement('p');
      pDiretor.className = 'credito-filme';
      pDiretor.textContent = `Direção: ${filme.diretor}`;
      divInfo.appendChild(pDiretor);
    }

    cartao.append(divCartaz, divInfo);
    container.appendChild(cartao);
  });
}

/**
 * Embaralha uma cópia do array usando o algoritmo Fisher-Yates
 */
function embaralharArray(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Preenche o e-mail automaticamente na página assinantes.html caso esteja na URL
 */
function preencherEmailDaUrl() {
  const elementoPagina = document.body.dataset.pagina;
  if (elementoPagina === 'assinantes') {
    const parametrosUrl = new URLSearchParams(window.location.search);
    const emailParametro = parametrosUrl.get('email');
    const campoEmailCadastro = document.getElementById('campo-email-cadastro');

    if (emailParametro && campoEmailCadastro) {
      campoEmailCadastro.value = emailParametro;
    }
  }
}

/**
 * Controle do formulário da home (redirecionamento) e do cadastro completo com modal
 */
function iniciarBoletimEModal() {
  const formularioNewsletter = document.querySelector('[data-formulario-boletim]');
  const campoEmailHome = document.getElementById('campo-email');
  const statusEmail = document.getElementById('status-email');

  const formularioCadastro = document.getElementById('formulario-completo');
  const campoNome = document.getElementById('campo-nome');
  const campoEmailCadastro = document.getElementById('campo-email-cadastro');

  const modal = document.getElementById('modal-sucesso');
  const botaoFechar = document.getElementById('botao-fechar-modal');
  const conteudoModal = document.getElementById('conteudo-modal');

  let ultimoFoco = null;
  let formParaResetar = null;

  function preencherMensagemModal(nome, email) {
    if (!conteudoModal) return;
    conteudoModal.replaceChildren();

    const strongNome = document.createElement('strong');
    strongNome.textContent = nome;

    const strongEmail = document.createElement('strong');
    strongEmail.textContent = email;

    conteudoModal.append(
      'Obrigado por se juntar ao CineClube, ',
      strongNome,
      '! Em breve, você receberá novidades e recomendações de filmes no seu e-mail (',
      strongEmail,
      ').'
    );
  }

  function abrirModal(nome, email) {
    if (!modal) return;
    ultimoFoco = document.activeElement;

    preencherMensagemModal(nome, email);

    modal.classList.add('esta-aberto');
    modal.setAttribute('aria-hidden', 'false');

    if (botaoFechar) {
      botaoFechar.focus();
    }
  }

  function fecharModal() {
    if (!modal) return;
    modal.classList.remove('esta-aberto');
    modal.setAttribute('aria-hidden', 'true');

    if (formParaResetar) {
      formParaResetar.reset();
      formParaResetar = null;
    }

    if (ultimoFoco && typeof ultimoFoco.focus === 'function') {
      ultimoFoco.focus();
    }
  }

  if (formularioNewsletter) {
    formularioNewsletter.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const email = campoEmailHome ? campoEmailHome.value.trim() : '';
      if (!email) {
        if (statusEmail) {
          statusEmail.textContent = 'Por favor, informe um endereço de e-mail válido.';
        }
        return;
      }

      window.location.href = `assinantes.html?email=${encodeURIComponent(email)}`;
    });
  }

  if (formularioCadastro) {
    formularioCadastro.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const nome = campoNome ? campoNome.value.trim() : '';
      const email = campoEmailCadastro ? campoEmailCadastro.value.trim() : '';

      if (!nome || !email) return;

      formParaResetar = formularioCadastro;
      abrirModal(nome, email);
    });
  }

  if (botaoFechar) {
    botaoFechar.addEventListener('click', fecharModal);
  }

  if (modal) {
    modal.addEventListener('click', (evento) => {
      if (evento.target === modal) {
        fecharModal();
      }
    });
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && modal && modal.classList.contains('esta-aberto')) {
      fecharModal();
    }
  });
}

/**
 * Controle do carrossel da página inicial
 */
function iniciarCarrossel() {
  const carrossel = document.querySelector('[data-carrossel]');
  if (!carrossel) return;

  const slides = Array.from(carrossel.querySelectorAll('[data-slide]'));
  const pontos = Array.from(carrossel.querySelectorAll('[data-slide-para]'));
  const botaoAnterior = carrossel.querySelector('[data-carrossel-anterior]');
  const botaoProximo = carrossel.querySelector('[data-carrossel-proximo]');
  const statusEl = carrossel.querySelector('[data-status-carrossel]');

  if (slides.length === 0) return;

  let indiceAtual = slides.findIndex((slide) => slide.classList.contains('esta-ativo'));
  if (indiceAtual < 0) indiceAtual = 0;

  let intervaloAutoplay = null;

  function mostrarSlide(novoIndice) {
    indiceAtual = (novoIndice + slides.length) % slides.length;

    slides.forEach((slide, idx) => {
      const ativo = idx === indiceAtual;
      slide.classList.toggle('esta-ativo', ativo);
      slide.setAttribute('aria-hidden', String(!ativo));
    });

    pontos.forEach((ponto, idx) => {
      const ativo = idx === indiceAtual;
      ponto.classList.toggle('esta-ativo', ativo);
      ponto.setAttribute('aria-pressed', String(ativo));
    });

    if (statusEl) {
      statusEl.textContent = `Slide ${indiceAtual + 1} de ${slides.length}`;
    }
  }

  function proximoSlide() {
    mostrarSlide(indiceAtual + 1);
  }

  function slideAnterior() {
    mostrarSlide(indiceAtual - 1);
  }

  function iniciarAutoplay() {
    pararAutoplay();
    intervaloAutoplay = window.setInterval(proximoSlide, 6500);
  }

  function pararAutoplay() {
    if (intervaloAutoplay !== null) {
      window.clearInterval(intervaloAutoplay);
      intervaloAutoplay = null;
    }
  }

  if (botaoProximo) {
    botaoProximo.addEventListener('click', () => {
      proximoSlide();
      iniciarAutoplay();
    });
  }

  if (botaoAnterior) {
    botaoAnterior.addEventListener('click', () => {
      slideAnterior();
      iniciarAutoplay();
    });
  }

  pontos.forEach((ponto) => {
    ponto.addEventListener('click', () => {
      const destino = Number(ponto.dataset.slidePara);
      if (!Number.isNaN(destino)) {
        mostrarSlide(destino);
        iniciarAutoplay();
      }
    });
  });

  carrossel.addEventListener('mouseenter', pararAutoplay);
  carrossel.addEventListener('mouseleave', iniciarAutoplay);

  mostrarSlide(indiceAtual);
  iniciarAutoplay();
}

/**
 * Recursos globais: menu mobile, ano atual e data de modificação do rodapé
 */
function iniciarRecursosGlobais() {
  const botaoMenu = document.getElementById('botao-menu');
  const menuPrincipal = document.getElementById('menu-principal');

  if (botaoMenu && menuPrincipal) {
    botaoMenu.addEventListener('click', () => {
      const estaAberto = menuPrincipal.classList.toggle('esta-aberto');
      botaoMenu.setAttribute('aria-expanded', String(estaAberto));
    });

    menuPrincipal.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuPrincipal.classList.remove('esta-aberto');
        botaoMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const anoAtualEl = document.getElementById('ano-atual');
  if (anoAtualEl) {
    anoAtualEl.textContent = String(new Date().getFullYear());
  }

  const dataModifEl = document.getElementById('data-modificacao');
  if (dataModifEl) {
    const dataObj = new Date(document.lastModified);
    if (!Number.isNaN(dataObj.getTime())) {
      dataModifEl.textContent = dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  }
}