const $ = (selector) => document.querySelector(selector);

// Quem pede menos movimento no sistema recebe só fades curtos, sem deslocamento.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Com JS, o CSS pode esconder o que vai surgir na rolagem; sem JS, tudo aparece de cara.
document.documentElement.classList.add('js');

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* Ícones das linguagens e ferramentas, em img/icons. A chave é o nome que aparece na tela;
   invert clareia os ícones pretos e lighten os muito escuros, para o fundo escuro. */
const icons = {
  'PHP': 'php', 'JavaScript': 'javascript', 'TypeScript': 'typescript', 'SQL': 'sql', 'HTML': 'html5', 'CSS': 'css3',
  'Laravel': 'laravel', 'Vue': 'vuejs', 'Node.js': 'nodejs', 'Express': 'express', 'MySQL': 'mysql', 'Docker': 'docker',
  'Linux': 'linux', 'Postman': 'postman', 'React Native': 'react', 'Expo': 'expo',
};
const inverted = ['express', 'linux'];
const lightened = ['mysql'];
function chip(name) {
  const file = icons[name];
  const item = el('li', {});
  if (file) {
    const img = el('img', { src: `img/icons/${file}.svg`, alt: '', width: 20, height: 20 });
    if (inverted.includes(file)) img.className = 'invert';
    if (lightened.includes(file)) img.className = 'lighten';
    item.append(img);
  }
  item.append(name);
  return item;
}

/* Projetos: para usar uma captura de tela, preencha image com o caminho do arquivo.
   text diz o que é e por que existe, role diz a minha parte e tags lista a stack. */
(() => {
  const projects = [
    { title: 'SPSkills, Tecnologias Web', image: 'img/logo-spskills.webp', alt: 'Logo do São Paulo Skills',
      url: 'https://github.com/Z4nettx/SENAI-SPSkills-2026',
      text: 'Toda a minha trajetória na ocupação 17 em um só lugar: um workshop, a seletiva para o estadual, mais três workshops e a etapa estadual, além de 24 projetos de treino. Vão de layouts em CSS e SVG a APIs REST, MVC em PHP e lojas em Vue, sempre cronometrados e sem internet.',
      role: 'Competidor, autor de todas as entregas',
      tags: ['Laravel', 'PHP', 'Vue', 'JavaScript', 'MySQL'] },
    { title: 'Calmind', image: 'img/logo-calmind.png', alt: 'Logo do Calmind',
      url: 'https://github.com/rbrecci/Calmind',
      site: 'https://rbrecci.github.io/Calmind/',
      text: 'TCC sobre o intervalo entre as sessões de terapia, pensado a partir de entrevistas com psicólogas e uma paciente. O paciente registra relatos e humor, e o psicólogo acompanha tarefas, agenda e conversa pelo app.',
      role: 'Back-end da API, numa equipe de 6',
      tags: ['Laravel', 'MySQL', 'React Native', 'Expo'] },
    { title: 'Liveable', image: 'img/logo-liveable.png', alt: 'Logo da Liveable', light: true,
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
    { title: 'Cervejaria Dogma', image: 'img/logo-dogma.png', alt: 'Logo da Cervejaria Dogma',
      url: 'https://github.com/Z4nettx/SENAI-1DSA-CodingFuture',
      text: 'Projeto escolar, feito só para aprendizagem: site de uma cervejaria artesanal com login, painel de administrador, CRUD de produtos e fornecedores e cadastro de usuários.',
      role: 'Scrum Master e back-end em PHP e MySQL, numa equipe de 6',
      tags: ['PHP', 'MySQL', 'CSS'] },
  ];

  // Desenhos em uma tela de 300 x 200, só de traço, para projetos sem logo.
  const art = {
    rosary: '<circle cx="150" cy="82" r="48" stroke-dasharray="0.1 18" stroke-width="12"/><path d="M150 130v18M150 146v40M136 160h28"/>',
  };

  $('#project-list').append(...projects.map(({ title, text, role, tags, url, site, image, alt, light, art: key }) => {
    const media = el('div', { className: light ? 'media light' : 'media' });
    if (image) {
      media.append(el('img', { src: image, alt: alt ?? `Tela do projeto ${title}`, loading: 'lazy' }));
    } else {
      media.innerHTML = `<svg viewBox="0 0 300 200" aria-hidden="true">${art[key]}</svg>`;
    }
    const links = el('div', { className: 'links' },
      el('a', { href: url, target: '_blank', rel: 'noopener', textContent: 'Código' }),
      ...(site ? [el('a', { href: site, target: '_blank', rel: 'noopener', textContent: 'Ver site' })] : []));
    return el('li', { className: 'card' },
      media,
      el('div', { className: 'card-body' },
        el('h3', {}, el('a', { href: url, target: '_blank', rel: 'noopener', textContent: title })),
        el('p', { textContent: text }),
        ...(role ? [el('p', { className: 'role' }, el('strong', { textContent: 'Meu papel: ' }), role)] : []),
        el('ul', { className: 'chips small', ariaLabel: 'Tecnologias' }, ...tags.map(chip)),
        links));
  }));
})();

/* Abertura: o Eduardo surge desfocando e o Zanetti sobe letra a letra. O header só aparece depois de rolar. */
(() => {
  const hello = $('.hello');
  const hero = $('.hero');
  const topbar = $('.topbar');
  const hint = $('.scroll-hint');

  // Cada letra do Zanetti vira um span, para subir em cascata.
  const last = $('.hello .last .word');
  const letters = [...last.textContent].map((char) => el('span', { className: 'letter', textContent: char }));
  letters.forEach((letter, i) => letter.style.setProperty('--i', i));
  last.replaceChildren(...letters);

  // O "Zanetti" ocupa quase toda a largura, sem passar da altura da tela; o "Eduardo" segue em proporção.
  function fit() {
    hello.style.setProperty('--big', '100px');
    const size = Math.min((100 * hello.clientWidth * 0.98) / last.offsetWidth, innerHeight * 0.4);
    hello.style.setProperty('--big', `${size}px`);
  }
  fit();
  document.fonts.ready.then(fit);
  addEventListener('resize', fit);

  // Dois quadros garantem que o estado escondido foi pintado antes de animar.
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    hello.classList.add('shown');
    hero.classList.add('shown');
  }));
  document.fonts.ready.then(start);

  // Ao rolar: o header desce do topo e o título vai se apagando e encolhendo.
  let queued = false;
  function onScroll() {
    queued = false;
    topbar.classList.toggle('on', scrollY > 40);
    if (reduceMotion.matches) return;
    const p = Math.min(scrollY / (innerHeight * 0.7), 1);
    hello.style.transform = `translateY(${p * -48}px) scale(${1 - p * 0.05})`;
    hello.style.opacity = 1 - p;
    hint.style.opacity = Math.max(0, 1 - p * 4);
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

/* Entrada na rolagem: cada seção vai surgindo conforme chega na tela */
(() => {
  const targets = document.querySelectorAll([
    '.about-text', '.about-photo', '.label', '.card', '.stack > div',
    '.timeline > li', '.contact > *',
  ].join(', '));
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    // Os que entram juntos na tela aparecem em cascata, na ordem em que estão na página.
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      entry.target.style.setProperty('--delay', `${Math.min(i, 8) * 80}ms`);
      entry.target.classList.add('shown');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

  targets.forEach((target) => {
    target.classList.add('reveal');
    observer.observe(target);
  });
})();

/* Barra de progresso da leitura, na borda de baixo do topo */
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

/* Contato, aviso e seção ativa no menu */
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
const areas = [...document.querySelectorAll('main > section')];
function markSection() {
  const middle = innerHeight / 2;
  const current = areas.find((area) => {
    const box = area.getBoundingClientRect();
    return box.top <= middle && box.bottom > middle;
  });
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
    ['Ir para o sobre', go('sobre')],
    ['Ir para os projetos', go('projetos')],
    ['Ir para a stack', go('stack')],
    ['Ir para a trajetória', go('trajetoria')],
    ['Ir para o contato', go('contato')],
    ['Copiar e-mail', copyEmail],
    ['Abrir GitHub', () => open('https://github.com/Z4nettx', '_blank', 'noopener')],
    ['Abrir LinkedIn', () => open('https://www.linkedin.com/in/eduardozanettiluis', '_blank', 'noopener')],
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
