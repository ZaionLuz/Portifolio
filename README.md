# Zaion Araújo — portfólio

Meu portfólio, feito no Brasil para conseguir meu primeiro estágio em desenvolvimento de software, de forma remota. Ele reúne quem eu sou, os projetos que construí, as tecnologias que uso e um jeito direto de falar comigo.

[![Testes](https://github.com/ZaionLuz/Portifolio/actions/workflows/portfolio-checks.yml/badge.svg)](https://github.com/ZaionLuz/Portifolio/actions/workflows/portfolio-checks.yml)

**Acesse:** https://zaionluz.github.io/Portifolio/

## O que você encontra no site

- **Apresentação:** quem eu sou e o que busco. Sou estudante de Ciência da Computação no IFCE e construo sistemas completos, com banco de dados, testes e deploy, em Python, Java e web.
- **Resumo em 30s:** uma janela para quem está recrutando, com o essencial sobre mim e os projetos para olhar primeiro.
- **Projetos:** oito trabalhos, cada um com um estudo de caso em página própria e a situação real em que está: Alfabeto manual de Libras (no ar), LeitorLabial (protótipo, leitura experimental de cinco palavras), Fantasy Basquete (projeto completo), Rota 304 (sistema completo), BarberManager (SaaS completo), Helly Viagens (logo final), Maria Marta Andrade (site publicado) e Corte & Navalha (demonstração interativa). Nenhum resultado comercial é atribuído sem ter sido informado.
- **Stack:** as tecnologias que uso. Tocar em uma delas leva a um projeto ou aos repositórios em que ela aparece.
- **GitHub:** um painel com meus repositórios públicos, as linguagens que uso e uma consulta no estilo SQL que filtra esses dados no próprio navegador.
- **Contato:** formulário que prepara a mensagem no WhatsApp para você revisar e enviar, botão para copiar o e-mail e currículo em PDF. O site não tem servidor próprio e não guarda o que é digitado no formulário.

## Como ele foi pensado

- Em português e em inglês, com tema claro e escuro.
- Com foco **Geral**, **Desenvolvimento** ou **Design**, que reorganiza a leitura das seções e dos projetos.
- Responsivo, do celular ao desktop, e legível mesmo sem JavaScript.
- Nome em vidro: "Zaion" refrata feixes de luz e adesivos dos meus projetos, em WebGL puro (`js/vidro.js`); o relevo das letras sai de `scripts/vidro_nome.py`.
- A troca de tema e os vídeos dos projetos abrem em uma matriz de pontos, e os rótulos se decodificam na troca de idioma.
- Retrato em código: a foto é redesenhada em WebGL com o texto do próprio script (`js/portrait.js`), sem biblioteca externa.
- Respeita a preferência de movimento reduzido e funciona por teclado.
- Com página 404 própria, em que o 0 é o sol se pondo no fim de uma pista e essa pista é um jogo de ritmo ([créditos das músicas](CREDITOS.md)), e uma página para quando falta internet, com um jogo da cobrinha.

A paleta é a mesma da minha identidade: pôr do sol, com roxo escuro, laranja, coral e dourado; no tema claro o fundo é pêssego.

## Tecnologias

HTML, CSS e JavaScript puros, sem framework e sem etapa de build, publicado no GitHub Pages. Os testes usam Playwright e rodam a cada push. Tipografia Geist e Geist Mono.

A estrutura de interação foi inspirada em um [portfólio de referência](https://lopsxzale.github.io/?lang=en), com implementação própria.

O vidro, a matriz de pontos e o texto que se decodifica foram inspirados no [HAOQI.DESIGN](https://haoqi.design/), de Haoqi Wen, a partir do [artigo técnico](https://tympanus.net/codrops/2026/08/15/inside-haoqi-design-letting-dom-and-webgl-share-a-retro-futurist-stage/) dele, com código, forma e desenhos próprios.
