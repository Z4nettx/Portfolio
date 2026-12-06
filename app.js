const $ = (selector) => document.querySelector(selector);

// Quem pede menos movimento no sistema não recebe parallax, letras pulando nem fotos trocando sozinhas.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* Nome interativo: as letras sobem e trocam de cor perto do ponteiro */
(() => {
  const name = $('.name');
  const lines = [...name.querySelectorAll('.name-line')];
  const letters = lines.flatMap((line, row) => {
    const spans = [...line.textContent].map((char) => el('span', { className: 'letter', textContent: char }));
    line.replaceChildren(...spans);
    return spans.map((span) => ({ span, near: row === 0 ? '--accent' : '--text', current: 0 }));
  });

  let pointer = null;
  let frame = 0;
  let introStart = null;

  function paint({ span, near, current }) {
    span.style.transform = reduceMotion.matches ? '' : `translateY(${current * -0.12}em)`;
    span.style.color = current > 0.01 ? `color-mix(in srgb, var(${near}) ${current * 100}%, currentcolor)` : '';
  }

  function fit() {
    letters.forEach((letter) => { letter.current = 0; paint(letter); });
    lines.forEach((line) => { line.style.fontSize = '100px'; });
    const widest = Math.max(...lines.map((line) => line.offsetWidth));
    const size = Math.min((100 * name.clientWidth * 0.84) / widest, innerHeight * 0.28);
    lines.forEach((line) => { line.style.fontSize = `${size}px`; });
    letters.forEach((letter) => {
      const box = letter.span.getBoundingClientRect();
      Object.assign(letter, { x: box.left + box.width / 2, y: box.top + box.height / 2 + scrollY, reach: size });
    });
  }

  function tick(time) {
    let moving = false;
    const intro = introStart === null ? null : (time - introStart) / 1400;

    letters.forEach((letter, i) => {
      let target = 0;
      if (intro !== null) {
        target = Math.max(0, 1 - Math.abs(intro * (letters.length + 6) - 3 - i) / 3);
      } else if (pointer) {
        target = Math.max(0, 1 - Math.hypot(pointer.x - letter.x, pointer.y - letter.y) / (letter.reach * 1.1));
      }
      letter.current += (target - letter.current) * 0.18;
      if (Math.abs(target - letter.current) > 0.005) moving = true;
      paint(letter);
    });

    if (intro !== null && intro >= 1) introStart = null;
    frame = moving || introStart !== null ? requestAnimationFrame(tick) : 0;
  }

  const wake = () => { frame ||= requestAnimationFrame(tick); };

  document.fonts.ready.then(() => {
    fit();
    if (reduceMotion.matches) return;
    introStart = performance.now();
    wake();
  });
  addEventListener('resize', fit);

  const hero = $('.hero');
  hero.addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.pageY };
    introStart = null;
    wake();
  });
  const release = () => { pointer = null; wake(); };
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);
})();

/* Cena da abertura: cada camada acompanha o ponteiro numa profundidade */
(() => {
  const hero = $('.hero');
  const layers = [...document.querySelectorAll('.scene [data-depth]')];
  const move = (x, y) => layers.forEach((layer) => {
    const depth = reduceMotion.matches ? 0 : Number(layer.dataset.depth);
    layer.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
  });
  hero.addEventListener('pointermove', (event) => {
    move(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5);
  });
  hero.addEventListener('pointerleave', () => move(0, 0));
})();

/* Carrossel de fotos: avança sozinho, para enquanto o ponteiro ou o foco estão nele
   e tem um botão de pausa, que é o único jeito de parar no toque */
(() => {
  const shot = $('.shot');
  const slides = [...shot.querySelectorAll('.slides img')];
  let active = 0;
  let timer = 0;
  // Pausa escolhida pela pessoa: vale até ela retomar, mesmo depois que o ponteiro sai.
  let stopped = reduceMotion.matches;

  const dots = slides.map((_, i) => {
    const dot = el('button', { type: 'button', ariaLabel: `Ver foto ${i + 1} de ${slides.length}` });
    dot.addEventListener('click', () => show(i));
    return dot;
  });

  const toggle = el('button', { type: 'button', className: 'toggle' });
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M9 6v12M15 6v12"/><path class="i-play" d="M8 5.5v13l10.5-6.5z"/></svg>';
  function label() {
    toggle.ariaLabel = stopped ? 'Retomar a troca de fotos' : 'Pausar a troca de fotos';
    toggle.classList.toggle('paused', stopped);
  }
  // O clique é uma escolha explícita, por isso retoma mesmo com o ponteiro ou o foco em cima.
  toggle.addEventListener('click', () => {
    stopped = !stopped;
    label();
    if (stopped) pause(); else play();
  });
  label();
  $('.dots').append(toggle, ...dots);

  function show(i) {
    active = i;
    slides.forEach((slide, n) => slide.classList.toggle('active', n === i));
    dots.forEach((dot, n) => dot.setAttribute('aria-current', n === i));
  }

  const pause = () => clearInterval(timer);
  const play = () => {
    pause();
    if (!stopped) timer = setInterval(() => show((active + 1) % slides.length), 4500);
  };
  shot.addEventListener('pointerenter', pause);
  shot.addEventListener('pointerleave', play);
  shot.addEventListener('focusin', pause);
  shot.addEventListener('focusout', play);

  show(0);
  play();
})();

/* Stack: cada card abre o que eu faço com a tecnologia.
   Nos frameworks, parts lista as ferramentas que uso dentro deles, com o ícone do sprite. */
(() => {
  const details = {
    'Laravel': {
      text: 'Meu framework principal no back-end. Construo APIs REST completas nele: autenticação, validação, regras de negócio e respostas em JSON.',
      parts: [
        ['i-orm', 'Eloquent ORM', 'Modelo as tabelas e seus relacionamentos para buscar, filtrar e salvar dados sem escrever SQL à mão.'],
        ['i-migration', 'Migrations e Seeds', 'Crio o banco inteiro por código e já preencho com dados de teste, para recriar tudo com um comando.'],
        ['i-form', 'Form Requests', 'Valido cada formulário numa classe própria, então o controller só recebe dado já conferido.'],
        ['i-api', 'API Resources', 'Padronizo as respostas JSON e controlo quais campos cada rota devolve.'],
        ['i-filter', 'Middlewares', 'Confiro login e permissão antes de liberar as rotas e registro as ações feitas.'],
      ],
    },
    'PHP': { text: 'Programo em PHP orientado a objetos e faço back-ends completos, com login, painel de administrador e CRUD.' },
    'PDO e MVC sem framework': { text: 'Sei montar um sistema do zero sem framework, separando à mão rotas, controllers, models com PDO e views.' },
    'Node.js': { text: 'Usei pouco, para rodar JavaScript no servidor em projetos pequenos. No back-end, meu foco é o Laravel.' },
    'Express': { text: 'Montei rotas simples ligando projetos JavaScript ao banco de dados. Uso pontual, bem menor que o de Laravel.' },
    'JavaScript': { text: 'Uso para deixar as páginas interativas: reagir a cliques, montar conteúdo na tela e conversar com APIs sem recarregar.' },
    'Fetch e Axios': { text: 'Ligo as telas às APIs, enviando o token de login no cabeçalho e tratando cada resposta.' },
    'async/await': { text: 'Escrevo as chamadas às APIs de forma assíncrona, esperando a resposta sem travar a tela e mostrando o erro quando algo falha.' },
    'Vue': {
      text: 'Meu framework de front-end. Monto nele telas que se atualizam sozinhas conforme os dados mudam, consumindo as APIs que eu mesmo construo.',
      parts: [
        ['i-component', 'Componentização', 'Quebro as telas em componentes reaproveitáveis, o que deixa montar páginas novas bem mais rápido.'],
        ['i-compose', 'Composition API', 'Escrevo os componentes com <script setup>, usando ref e computed para o estado de cada tela.'],
        ['i-route', 'Vue Router', 'Organizo a navegação entre páginas e bloqueio as que exigem login, sem recarregar o site.'],
      ],
    },
    'HTML e CSS': { text: 'Monto as páginas do zero, com HTML semântico e CSS próprio, incluindo animações e desenhos em SVG. Este portfólio foi feito assim.' },
    'Flexbox e Grid': { text: 'Uso para montar layouts que se ajustam a qualquer tela. A stack em funil que você está vendo é um grid recalculado a cada largura.' },
    'Mobile-first': { text: 'Começo pelo celular: testo em 375 × 667 e deixo os botões com pelo menos 44px de altura para o toque.' },
    'Bootstrap': { text: 'Uso quando preciso montar telas rápido, aproveitando o grid e os componentes prontos.' },
    'MySQL': { text: 'É o banco que mais uso: crio as tabelas, escrevo as consultas e entrego sempre com o dump junto.' },
    'SQLite': { text: 'Uso em projetos Laravel menores, porque o banco fica num único arquivo e roda sem instalar servidor.' },
    'Modelagem relacional': { text: 'Planejo as tabelas e suas ligações antes de codar, mantendo o mesmo tipo de dado, como decimal(10,2), do banco até a validação.' },
    'Consultas de agregação': { text: 'Somo, conto e agrupo registros com SUM, COUNT e GROUP BY para gerar totais e relatórios.' },
    'Transações': { text: 'Agrupo gravações que dependem umas das outras, como uma reserva e o bloqueio do horário: ou tudo é salvo, ou nada.' },
    'Dumps e seeds': { text: 'Entrego os projetos com o dump do banco ou com seeders, para qualquer pessoa recriar tudo igual.' },
    'Hash com Bcrypt ou Argon2': { text: 'Guardo as senhas sempre com hash, em Bcrypt ou Argon2, nunca em texto puro.' },
    'Token Bearer': { text: 'Faço o login por token com o Sanctum: depois de entrar, cada pedido leva o token no cabeçalho.' },
    'Rate limit': { text: 'Limito tentativas repetidas, como no login, e devolvo HTTP 429 para quem insiste demais.' },
    'Consultas preparadas': { text: 'Separo os dados do usuário do SQL para impedir injeção. No Laravel, o Eloquent já faz isso por mim.' },
    'Middleware de auditoria': { text: 'Registro as ações feitas no sistema, para saber quem fez o quê e quando.' },
    'Linux com Apache': { text: 'Publico os projetos em servidor Linux com Apache, conferindo cada caminho de subpasta antes de entregar.' },
    'Docker Containers': { text: 'Rodo os projetos em containers, para o ambiente ser o mesmo na minha máquina e na entrega.' },
    'Firefox Developer Edition': { text: 'É onde testo e depuro as telas antes de entregar, com as ferramentas de desenvolvedor sempre abertas.' },
    'PhpStorm': { text: 'É onde escrevo meus back-ends em Laravel e PHP.' },
    'WebStorm': { text: 'É onde escrevo meus front-ends em Vue e JavaScript.' },
    'MySQL Workbench': { text: 'Uso para modelar o banco em diagrama, testar consultas e gerar os dumps.' },
  };

  const icon = (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
  };

  const dialog = $('#tech');
  // O clique no esmaecido chega no próprio dialog; o conteúdo fica em .tech-box.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  document.querySelectorAll('.layer li').forEach((tile) => {
    // O hífen opcional (U+00AD) só serve para a quebra de linha e não entra no nome.
    const name = tile.querySelector('span').textContent.replaceAll('­', '');
    const { text, parts = [] } = details[name];
    const more = parts.length ? `, com mais ${parts.length} ferramentas dentro` : '';
    const button = el('button', { type: 'button', ariaLabel: `${name}: ver o que faço${more}`, ariaHasPopup: 'dialog' });
    button.addEventListener('click', () => {
      $('#tech-icon').replaceChildren(tile.querySelector('img, svg').cloneNode(true));
      $('#tech-name').textContent = name;
      $('#tech-text').textContent = text;
      $('#tech-parts').replaceChildren(...parts.map(([id, partName, partText]) => el('li', {},
        icon(id),
        el('div', {}, el('strong', { textContent: partName }), el('span', { textContent: partText })))));
      dialog.showModal();
    });
    // A etiqueta avisa que o card esconde mais ferramentas, senão ninguém clicaria para descobrir.
    if (parts.length) tile.append(el('span', { className: 'more', textContent: `+${parts.length}`, ariaHidden: 'true' }));
    tile.append(button);
  });
})();

/* Stack em funil: cada linha tem menos cards que a de cima, e a primeira cresce com a largura da tela */
function buildFunnels() {
  document.querySelectorAll('.layer ul').forEach((list) => {
    const items = [...list.children];
    let narrowest = 1;
    while ((narrowest * (narrowest + 1)) / 2 < items.length) narrowest += 1;

    // 128px é a menor largura confortável de um card e 10px o espaço entre eles.
    const fit = Math.floor((list.parentElement.clientWidth + 10) / 138);
    // Metade mais um fecha o funil em duas linhas; só vale quando cabe inteira, senão sobraria card sozinho.
    const wide = Math.floor(items.length / 2) + 1;
    const widest = fit >= wide ? Math.max(narrowest, wide) : narrowest;

    // Cada card ocupa duas meias colunas, o que permite centralizar linhas pares e ímpares.
    list.style.gridTemplateColumns = `repeat(${widest * 2}, minmax(0, 1fr))`;
    list.style.maxWidth = `calc(${widest} * var(--tile) + ${widest - 1} * var(--gap))`;

    for (let first = 0, row = 1; first < items.length; row += 1) {
      const line = items.slice(first, first + widest - row + 1);
      line.forEach((item, i) => {
        item.style.gridRow = row;
        item.style.gridColumn = `${widest - line.length + 1 + i * 2} / span 2`;
      });
      first += line.length;
    }
  });
}
addEventListener('resize', buildFunnels);
buildFunnels();

/* Projetos: para usar uma captura de tela, preencha image com o caminho do arquivo.
   text diz o que é e por que existe, role diz a minha parte e tags lista a stack. */
(() => {
  const projects = [
    { title: 'SPSkills, Tecnologias Web', featured: true, image: 'img/logo-spskills.webp', alt: 'Logo do São Paulo Skills', logo: true,
      url: 'https://github.com/Z4nettx/SENAI-SPSkills-2026',
      text: 'Toda a minha trajetória na ocupação 17 em um só lugar: um workshop, a seletiva para o estadual, mais três workshops e a etapa estadual, além de 24 projetos de treino. Vão de layouts em CSS e SVG a APIs REST, MVC em PHP e lojas em Vue, sempre cronometrados e sem internet.',
      role: 'Competidor, autor de todas as entregas',
      tags: ['Laravel', 'PHP', 'Vue', 'JavaScript', 'MySQL'] },
    { title: 'Calmind', image: 'img/logo-calmind.png', alt: 'Logo do Calmind', logo: true,
      url: 'https://github.com/rbrecci/Calmind',
      site: 'https://rbrecci.github.io/Calmind/',
      text: 'TCC sobre o intervalo entre as sessões de terapia, pensado a partir de entrevistas com psicólogas e uma paciente. O paciente registra relatos e humor, e o psicólogo acompanha tarefas, agenda e conversa pelo app.',
      role: 'Back-end da API, numa equipe de 6',
      tags: ['Laravel', 'MySQL', 'React Native', 'Expo'] },
    { title: 'Liveable', image: 'img/logo-liveable.png', alt: 'Logo da Liveable', logo: true, light: true,
      url: 'https://github.com/Z4nettx/liveable-app',
      text: 'Plataforma de aluguel de imóveis para anunciar, buscar, reservar, favoritar e avaliar hospedagens. O front em Vue conversa com uma API REST em Laravel, com login protegido pelo Sanctum.',
      role: 'Construção da API REST em Laravel, numa equipe de 5',
      tags: ['Vue', 'TypeScript', 'Laravel', 'MySQL'] },
    { title: 'Diário Católico', art: 'rosary',
      url: 'https://github.com/Z4nettx/DiarioCatolico',
      site: 'https://diariocatolico.vercel.app',
      text: 'Nasceu da minha rotina de oração: abre direto nos mistérios do terço do dia e no vídeo de oração correspondente, escolhidos pelo dia da semana, sem precisar procurar.',
      role: 'Projeto pessoal, do início ao fim',
      tags: ['HTML', 'CSS', 'JavaScript'] },
    { title: 'Cervejaria Dogma', image: 'img/logo-dogma.png', alt: 'Logo da Cervejaria Dogma', logo: true,
      url: 'https://github.com/Z4nettx/SENAI-1DSA-CodingFuture',
      text: 'Projeto escolar, feito só para aprendizagem: site de uma cervejaria artesanal com login, painel de administrador, CRUD de produtos e fornecedores e cadastro de usuários.',
      role: 'Scrum Master e back-end em PHP e MySQL, numa equipe de 6',
      tags: ['PHP', 'MySQL', 'CSS'] },
  ];

  // Desenhos em uma tela de 320 x 180; a classe fill preenche, o resto é só traço.
  const art = {
    rosary: '<circle cx="160" cy="74" r="44" stroke-dasharray="0.1 17.2" stroke-width="12"/><path d="M160 118v18M160 134v34M148 146h24"/>',
  };

  $('#project-grid').append(...projects.map(({ title, text, role, tags, url, site, image, alt, logo, light, art: key, featured }) => {
    const media = el('div', { className: ['media', logo && 'logo', light && 'light'].filter(Boolean).join(' ') });
    if (image) {
      media.append(el('img', { src: image, alt: alt ?? `Tela do projeto ${title}`, loading: 'lazy' }));
    } else {
      media.innerHTML = `<svg viewBox="0 0 320 180" aria-hidden="true">${art[key]}</svg>`;
    }
    const tip = el('span', { className: 'tip', textContent: 'Ver mais', ariaHidden: 'true' });
    const card = el('li', { className: featured ? 'card featured' : 'card' },
      media,
      el('div', { className: 'card-body' },
        el('h3', {}, el('a', { href: url, target: '_blank', rel: 'noopener', textContent: title })),
        el('p', { textContent: text }),
        ...(role ? [el('p', { className: 'role' }, el('strong', { textContent: 'Meu papel: ' }), role)] : []),
        ...(site ? [el('a', { className: 'site', href: site, target: '_blank', rel: 'noopener', textContent: 'Ver site' })] : []),
        // Por último, para as etiquetas fecharem todos os cards na mesma altura.
        el('ul', { className: 'tags', ariaLabel: 'Tecnologias' }, ...tags.map((tag) => el('li', { textContent: tag })))),
      tip);
    // O balão acompanha o ponteiro sem passar das bordas, que cortariam o texto.
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
      tip.style.left = `${clamp(event.clientX - box.left, 60, box.width - 60)}px`;
      tip.style.top = `${clamp(event.clientY - box.top, 60, box.height - 8)}px`;
    });
    card.addEventListener('pointerleave', () => tip.removeAttribute('style'));
    return card;
  }));
})();

/* Entrada na rolagem: títulos, textos e cards surgem quando chegam na tela.
   Roda depois dos cards de projeto, que são criados pelo bloco acima. */
(() => {
  // Sem JS, nada é escondido. Com menos movimento pedido, o CSS troca tudo por um fade só de opacidade.
  if (!('IntersectionObserver' in window)) return;

  // Blocos surgem com movimento; textos surgem com fade, cada linha por si, em cascata.
  const blocks = '.section h2, .layer li, .card, .team';
  const texts = [
    '.hero-text p', '.hero-text .actions', '.section .lead', '.layer h3', '.card-body > *',
    '.timeline .when', '.timeline h3', '.timeline p', '.learned h3', '.learned li',
    '.contact .email', '.contact .actions',
  ].join(', ');
  document.querySelectorAll(texts).forEach((text) => text.classList.add('fade-text'));
  const targets = document.querySelectorAll(`${blocks}, ${texts}`);

  const observer = new IntersectionObserver((entries) => {
    // Os que entram juntos na tela aparecem em cascata, na ordem em que estão na página.
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      entry.target.style.setProperty('--delay', `${Math.min(i, 10) * 60}ms`);
      entry.target.classList.add('shown');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  targets.forEach((target) => {
    target.classList.add('reveal');
    observer.observe(target);
  });
})();

/* Barra de progresso da leitura, no rodapé do topo */
(() => {
  const bar = $('.progress');
  let queued = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = `${max > 0 ? scrollY / max : 0} 1`;
    queued = false;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* Contato, aviso e seção ativa */
let toastTimer = 0;
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2500);
}

function copyEmail() {
  navigator.clipboard.writeText($('.email').textContent)
    .then(() => toast('E-mail copiado'))
    .catch(() => toast('Não consegui copiar. Selecione o e-mail na página.'));
}
$('#copy-email').addEventListener('click', copyEmail);

const navLinks = [...document.querySelectorAll('nav a')];
// O contato fica dentro da trajetória, então vale a última área que cruza o meio da tela.
const areas = [...document.querySelectorAll('main > section'), $('#contato')];
function markSection() {
  const middle = innerHeight / 2;
  const current = areas.filter((area) => {
    const box = area.getBoundingClientRect();
    return box.top <= middle && box.bottom > middle;
  }).pop();
  navLinks.forEach((link) => link.setAttribute('aria-current', link.hash === `#${current?.id}`));
  movePill(navLinks.find((link) => link.hash === `#${current?.id}`));
}

// O fundo de vidro copia a posição e o tamanho do link ativo, e o CSS anima a troca.
const pill = $('.nav-pill');
function movePill(link) {
  pill.classList.toggle('on', Boolean(link));
  if (!link) return;
  pill.style.translate = `${link.offsetLeft}px ${link.offsetTop}px`;
  pill.style.width = `${link.offsetWidth}px`;
  pill.style.height = `${link.offsetHeight}px`;
}
addEventListener('scroll', markSection, { passive: true });
addEventListener('resize', markSection);
markSection();
// A fonte da web muda a largura dos links quando termina de carregar.
document.fonts.ready.then(markSection);

/* Atalhos pelo teclado (Ctrl K) */
(() => {
  const dialog = $('#palette');
  const input = $('#palette-input');
  const list = $('#palette-list');
  const go = (id) => () => document.getElementById(id).scrollIntoView();

  const commands = [
    ['Ir para o início', go('inicio')],
    ['Ir para a stack', go('stack')],
    ['Ir para os projetos', go('projetos')],
    ['Ir para a trajetória', go('trajetoria')],
    ['Ir para o contato', go('contato')],
    ['Copiar e-mail', copyEmail],
    ['Abrir GitHub', () => open('https://github.com/Z4nettx', '_blank', 'noopener')],
  ];

  const plain = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  let matches = commands;
  let active = 0;

  function render() {
    list.replaceChildren(...matches.map(([label], i) => {
      const item = el('li', { id: `command-${i}`, textContent: label, role: 'option' });
      item.setAttribute('aria-selected', i === active);
      item.addEventListener('click', () => run(i));
      return item;
    }));
    if (!matches.length) list.append(el('li', { textContent: 'Nenhum atalho com esse nome. Tente "contato".' }));
    input.setAttribute('aria-activedescendant', matches.length ? `command-${active}` : '');
    list.children[active]?.scrollIntoView({ block: 'nearest' });
  }

  function show() {
    if (dialog.open) return;
    input.value = '';
    matches = commands;
    active = 0;
    dialog.showModal();
    render();
  }

  function run(i) {
    const command = matches[i];
    if (!command) return;
    dialog.close();
    command[1]();
  }

  input.addEventListener('input', () => {
    matches = commands.filter(([label]) => plain(label).includes(plain(input.value.trim())));
    active = 0;
    render();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      run(active);
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && matches.length) {
      event.preventDefault();
      active = (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      render();
    }
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  // O botão do topo deixa o atalho visível; no Mac a tecla é Command, não Ctrl.
  const trigger = $('#open-palette');
  if (/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform ?? navigator.platform)) {
    trigger.querySelector('kbd').textContent = '⌘ K';
    trigger.setAttribute('aria-keyshortcuts', 'Meta+K');
  }
  trigger.addEventListener('click', show);

  addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      show();
    }
  });
})();
