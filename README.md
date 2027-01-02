# Portfólio, Eduardo Zanetti

Meu portfólio de desenvolvedor fullstack: projetos, stack e trajetória, incluindo a passagem pela São Paulo Skills na ocupação 17, Tecnologias Web.

**No ar:** https://z4nettx.github.io/Portfolio/

## Como é feito

HTML, CSS e JavaScript puros, sem framework e sem etapa de build. São três arquivos:

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura, textos fixos, stack e tags de prévia para redes sociais |
| `style.css` | Tema escuro editorial, layout responsivo e animações de entrada |
| `app.js` | Abertura animada, lista de projetos, entrada na rolagem e contato |

Destaques:

- **Abertura com o nome**: "Eduardo Zanetti" no centro da tela, com o Zanetti ajustado para ocupar quase toda a largura. As palavras sobem ao carregar, e cada seção surge quando chega na tela (`IntersectionObserver`).
- **Ícones das linguagens e ferramentas** em `img/icons`, tirados do [Devicon](https://devicon.dev), sem depender de CDN.
- **Visual editorial**: tipografia grande em Inter Tight, fundo quase preto, amarelo só nos detalhes e um rótulo fixo à esquerda de cada seção.
- **Botão "Ver currículo"** fixo no canto da tela, que abre o PDF de `docs/` em outra aba. Na seção de contato há também o botão "Baixar currículo". O PDF do site não tem telefone.
- **Português e inglês:** a chave PT/EN no canto da tela troca o site todo (a escolha fica salva, e `?lang=en` abre direto em inglês). Cada idioma tem o seu PDF em `docs/`, ambos sem telefone. Para traduzir um texto novo, basta pôr a versão em inglês em `data-en`.
- **Acessibilidade:** link para pular ao conteúdo, foco visível, alvos de toque de 44px e respeito ao `prefers-reduced-motion`. Sem JavaScript, todo o conteúdo aparece normalmente.

## Rodar localmente

Não precisa instalar nada. Basta servir a pasta, por exemplo:

```bash
python -m http.server 8000
```

E abrir `http://localhost:8000`.

## Como atualizar

- **Projetos:** edite a lista `projects` em `app.js`. Cada projeto tem `text` (o que é e por que existe), `role` (opcional, a minha parte) e `tags` (a stack). Para usar uma captura de tela, preencha `image` com o caminho do arquivo.
- **Stack:** edite as listas de Linguagens e Ferramentas na seção `#stack` do `index.html`. Para uma tecnologia nova, coloque o SVG em `img/icons` e registre o nome no objeto `icons` de `app.js`, que também mostra os ícones nos cards de projeto.
- **Foto do Sobre:** troque `img/calmind-apresentacao.jpg`.
- **Prévia nas redes sociais:** a imagem é `img/og-preview.jpg`, em 1200 × 630.

## Publicação

O site é publicado pelo GitHub Pages a partir da branch `main`. Cada push nela atualiza o site.
