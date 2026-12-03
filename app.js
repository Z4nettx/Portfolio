const $ = (selector) => document.querySelector(selector);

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
    span.style.transform = `translateY(${current * -0.12}em)`;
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
    const depth = Number(layer.dataset.depth);
    layer.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
  });
  hero.addEventListener('pointermove', (event) => {
    move(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5);
  });
  hero.addEventListener('pointerleave', () => move(0, 0));
})();

/* Carrossel de fotos: avança sozinho e para enquanto o ponteiro ou o foco estão nele */
(() => {
  const shot = $('.shot');
  const slides = [...shot.querySelectorAll('.slides img')];
  let active = 0;
  let timer = 0;

  const dots = slides.map((_, i) => {
    const dot = el('button', { type: 'button', ariaLabel: `Ver foto ${i + 1} de ${slides.length}` });
    dot.addEventListener('click', () => show(i));
    return dot;
  });
  $('.dots').append(...dots);

  function show(i) {
    active = i;
    slides.forEach((slide, n) => slide.classList.toggle('active', n === i));
    dots.forEach((dot, n) => dot.setAttribute('aria-current', n === i));
  }

  const pause = () => clearInterval(timer);
  const play = () => {
    pause();
    timer = setInterval(() => show((active + 1) % slides.length), 4500);
  };
  shot.addEventListener('pointerenter', pause);
  shot.addEventListener('pointerleave', play);
  shot.addEventListener('focusin', pause);
  shot.addEventListener('focusout', play);

  show(0);
  play();
})();

/* Stack: cada card abre uma explicação de onde a tecnologia entrou */
(() => {
  const details = {
    'Laravel': 'Framework de PHP que usei em APIs REST e portais seguros: criar, ler, editar, excluir, filtrar e ordenar.',
    'PHP': 'Linguagem que usei para criar sistemas back-end com rotas, middlewares e CRUD completo.',
    'Eloquent ORM': 'Nas provas das olimpíadas, me ajudava a buscar e salvar informações no banco de dados.',
    'Migrations e Seeds': 'Montam as tabelas do banco e já preenchem os primeiros dados, sem fazer tudo à mão.',
    'Form Requests': 'Nas provas das olimpíadas, conferiam se os formulários foram preenchidos do jeito certo.',
    'API Resources': 'Organizam o que o sistema responde. Usei junto com a autenticação de usuários pelo Sanctum.',
    'Middlewares': 'Funcionam como uma portaria: conferem e anotam cada pedido antes de ele passar.',
    'PDO e MVC sem framework': 'Organizei o código em partes (dados, telas e regras) sem usar ferramentas prontas.',
    'Node.js': 'Permite usar JavaScript no servidor, como alternativa ao PHP.',
    'Express': 'Usei pouco, em projetos JavaScript que precisavam conversar com o banco de dados.',
    'JavaScript': 'Dá vida às páginas: reage a cliques e muda o conteúdo sem precisar recarregar.',
    'Fetch e Axios': 'Buscam informações em outros sistemas e trazem a resposta para a tela.',
    'async/await': 'Faz o site esperar uma resposta chegar sem travar a tela.',
    'Vue': 'Cria telas que se atualizam sozinhas. Usei em projetos das olimpíadas e no Liveable.',
    'Componentização': 'Dividir a tela em peças que posso reaproveitar, como blocos de montar.',
    'Composition API': 'Um jeito de escrever o Vue que deixa cada parte da tela mais organizada.',
    'Vue Router': 'Nas olimpíadas, fazia a troca entre páginas sem recarregar o site inteiro.',
    'Pinia': 'Estava nos meus projetos Vue das olimpíadas. Guarda dados que várias telas usam.',
    'HTML e CSS': 'O HTML monta o conteúdo da página e o CSS cuida da aparência e das animações.',
    'Flexbox e Grid': 'Organizam os elementos na tela para o site se ajustar a cada tamanho.',
    'Mobile-first': 'Pensar primeiro no celular: botões fáceis de tocar e tudo legível na tela pequena.',
    'Bootstrap': 'Peças visuais prontas, que fazem ganhar tempo na montagem das telas.',
    'MySQL': 'Onde as informações do sistema ficam guardadas e organizadas.',
    'SQLite': 'Um banco de dados simples, em um único arquivo. Usei em alguns projetos Laravel.',
    'Modelagem relacional': 'Planejar como as informações se ligam, como cada pedido ao seu cliente.',
    'Consultas de agregação': 'Perguntas ao banco que somam e contam, para gerar totais e relatórios.',
    'Transações': 'Várias gravações valem juntas: se uma falhar, nenhuma é salva.',
    'Dumps e seeds': 'Uma cópia pronta do banco e dos dados iniciais, para recriar tudo na entrega.',
    'Hash com Bcrypt ou Argon2': 'A senha é embaralhada antes de ser guardada, e ninguém consegue lê-la.',
    'Token Bearer': 'Como um crachá digital: depois de entrar, ele mostra quem você é e o que pode fazer.',
    'Rate limit': 'Limita tentativas repetidas e bloqueia por um tempo quem insiste demais.',
    'Consultas preparadas': 'Impedem que alguém digite comandos em um formulário para invadir o banco.',
    'Middleware de auditoria': 'Um diário do sistema, que registra o que foi feito dentro dele.',
    'Linux com Apache': 'O computador servidor onde eu colocava as provas no ar. Um endereço errado zerava a nota.',
    'Docker Containers': 'Ambientes isolados, como caixas separadas, onde eu entregava as provas à distância.',
    'Firefox Developer Edition': 'O navegador usado para corrigir as provas, onde eu testava tudo antes de entregar.',
    'PhpStorm': 'Programa onde escrevo o código que roda no servidor.',
    'WebStorm': 'Programa onde escrevo o código das telas.',
    'MySQL Workbench': 'Programa para desenhar e consultar o banco de dados de forma visual.',
  };

  const dialog = $('#tech');
  // O clique no esmaecido chega no próprio dialog; o conteúdo fica em .tech-box.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  document.querySelectorAll('.layer li').forEach((tile) => {
    const name = tile.querySelector('span').textContent;
    const button = el('button', { type: 'button', ariaLabel: `${name}: ver mais`, ariaHasPopup: 'dialog' });
    button.addEventListener('click', () => {
      $('#tech-icon').replaceChildren(tile.querySelector('img, svg').cloneNode(true));
      $('#tech-name').textContent = name;
      $('#tech-text').textContent = details[name];
      dialog.showModal();
    });
    tile.append(button);
  });
})();

/* Stack em funil: cada linha tem menos cards que a de cima */
(() => {
  const lists = [...document.querySelectorAll('.layer ul')];

  function funnel(list) {
    const style = getComputedStyle(list);
    const tile = parseFloat(style.getPropertyValue('--tile'));
    const gap = parseFloat(style.columnGap);
    const items = [...list.children];
    const fits = Math.max(1, Math.floor((list.parentElement.clientWidth + gap) / (tile + gap)));
    let top = 1;
    while ((top * (top + 1)) / 2 < items.length) top += 1;
    const widest = Math.min(top, fits);

    // Cada card ocupa duas meias colunas, o que permite centralizar linhas pares e ímpares.
    list.style.gridTemplateColumns = `repeat(${widest * 2}, minmax(0, 1fr))`;
    // Se a tela cortou a largura do funil, os cards usam todo o espaço que sobrou.
    list.style.maxWidth = widest < top ? '' : `${widest * tile + (widest - 1) * gap}px`;

    let size = widest;
    for (let first = 0, row = 1; first < items.length; row += 1) {
      const line = items.slice(first, first + size);
      line.forEach((item, i) => {
        item.style.gridRow = row;
        item.style.gridColumn = `${widest - line.length + 1 + i * 2} / span 2`;
      });
      first += line.length;
      // Em tela estreita, repete a largura máxima até o restante caber num triângulo.
      const below = size - 1;
      if (below && items.length - first <= (below * (below + 1)) / 2) size = below;
    }
  }

  const arrange = () => lists.forEach(funnel);
  arrange();
  addEventListener('resize', arrange);
})();

/* Projetos: para usar uma captura de tela, preencha image com o caminho do arquivo */
(() => {
  const projects = [
    { title: 'SPSkills, Tecnologias Web', featured: true, image: 'img/logo-spskills.webp', alt: 'Logo do São Paulo Skills', logo: true,
      url: 'https://github.com/Z4nettx/SENAI-SPSkills-2026',
      text: 'Treinamento, seletivas e etapa estadual: módulos de 3 horas, tarefas de velocidade e desenvolvimento sem internet.' },
    { title: 'Calmind', image: 'img/logo-calmind.png', alt: 'Logo do Calmind', logo: true,
      url: 'https://github.com/rbrecci/Calmind',
      text: 'TCC em equipe no SENAI, com minha contribuição: aplicativo de saúde mental para o intervalo entre as sessões de terapia, com API Laravel e app em React Native.' },
    { title: 'Liveable', image: 'img/logo-liveable.png', alt: 'Logo da Liveable', logo: true, light: true,
      url: 'https://github.com/Z4nettx/liveable-app',
      text: 'Plataforma de aluguel de imóveis feita em grupo de cinco pessoas, com API em Laravel e interface em Vue.' },
    { title: 'Diário Católico', art: 'rosary',
      url: 'https://github.com/Z4nettx/DiarioCatolico',
      site: 'https://diariocatolico.vercel.app',
      text: 'Projeto pessoal que reúne os mistérios do terço do dia e o vídeo de oração correspondente, em HTML, CSS e JavaScript.' },
    { title: 'Cervejaria Dogma', image: 'img/logo-dogma.png', alt: 'Logo da Cervejaria Dogma', logo: true,
      url: 'https://github.com/Z4nettx/SENAI-1DSA-CodingFuture',
      text: 'Projeto de exemplo, feito apenas para aprendizagem escolar. Site de uma cervejaria artesanal, apresentada no projeto como premiada no RateBeer, com login, painel de administrador e CRUD em PHP e MySQL: cadastrar, listar, editar e excluir produtos e fornecedores.' },
  ];

  // Desenhos em uma tela de 320 x 180; a classe fill preenche, o resto é só traço.
  const art = {
    rosary: '<circle cx="160" cy="74" r="44" stroke-dasharray="0.1 17.2" stroke-width="12"/><path d="M160 118v18M160 134v34M148 146h24"/>',
  };

  $('#project-grid').append(...projects.map(({ title, text, url, site, image, alt, logo, light, art: key, featured }) => {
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
        ...(site ? [el('a', { className: 'site', href: site, target: '_blank', rel: 'noopener', textContent: 'Ver site' })] : [])),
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
}
addEventListener('scroll', markSection, { passive: true });
addEventListener('resize', markSection);
markSection();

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
  addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      show();
    }
  });
})();
