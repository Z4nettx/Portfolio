# Portfólio, Eduardo Zanetti

Meu portfólio de desenvolvedor fullstack: projetos, stack e trajetória, incluindo a passagem pela São Paulo Skills na ocupação 17, Tecnologias Web.

**No ar:** https://z4nettx.github.io/Portfolio/

## Como é feito

HTML, CSS e JavaScript puros, sem framework e sem etapa de build. São três arquivos:

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura, textos fixos, ícones da stack (sprite SVG) e tags de prévia para redes sociais |
| `style.css` | Tema escuro, layout responsivo mobile-first e animações |
| `app.js` | Nome interativo, parallax, carrossel, stack em funil, cards de projeto, contato e atalhos |

Destaques:

- **Paleta de atalhos** com `Ctrl K` (ou `⌘ K` no Mac) para navegar pelas seções e copiar o e-mail.
- **Efeitos na rolagem:** títulos, textos e cards entram em cascata quando chegam na tela (`IntersectionObserver`), e uma barra no topo mostra o progresso da leitura.
- **Stack em funil:** cada linha tem menos cards que a de cima, recalculada conforme a largura da tela.
- **Acessibilidade:** link para pular ao conteúdo, foco visível, alvos de toque de 44px, botão para pausar o carrossel e respeito ao `prefers-reduced-motion`.

## Rodar localmente

Não precisa instalar nada. Basta servir a pasta, por exemplo:

```bash
python -m http.server 8000
```

E abrir `http://localhost:8000`.

## Como atualizar

- **Projetos:** edite a lista `projects` em `app.js`. Cada projeto tem `text` (o que é e por que existe), `role` (opcional, a minha parte) e `tags` (a stack). Para usar uma captura de tela, preencha `image` com o caminho do arquivo.
- **Explicações da stack:** edite o objeto `details` em `app.js`. A chave precisa ser igual ao nome que aparece no card. Nos frameworks, `parts` lista as ferramentas usadas dentro deles, com o id do ícone no sprite, e o card ganha a etiqueta "+N" sozinho.
- **Fotos do carrossel:** acrescente uma tag `img` dentro de `.slides` em `index.html`.
- **Prévia nas redes sociais:** a imagem é `img/og-preview.jpg`, em 1200 × 630.

## Publicação

O site é publicado pelo GitHub Pages a partir da branch `main`. Cada push nela atualiza o site.
