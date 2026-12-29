# Caverna da Tech — regras do site

Site estático: `index.html`, `css/site.css` e `js/caverna.js`. Publicado na Vercel a partir da branch `main`.
A página é uma caverna 3D em tempo real (Three.js em `js/vendor/`, WebGL). Rolar a tela é caminhar: entrada, sites, impressão 3D, treinamento em IA e saída.

## Marca
- O nome é **Caverna da Tech** (não "Caverna da Tecnologia").
- Logo: caverna com cérebro neon e o nome em prata com TECH verde inclinado. No site ela aparece só no rodapé (`img/logo-escura.webp`). O topo fica sem logo, a pedido do Matheus.
- Paleta: fundo preto, verde neon (#2BDC74) e prata. Tudo em `:root` no `css/site.css`. A variável `--luz` é a cor da marca escolhida por quem visita.
- Títulos: Anybody. Texto: Geologica. As duas ficam em `fonts/` (licença SIL OFL).
- Toda animação nova precisa respeitar `prefers-reduced-motion` (constante `parado` no `js/caverna.js`).
- O e-mail não aparece no site. Contato só pelo WhatsApp: o símbolo no canto e o botão da saída usam a mesma mensagem, montada na função `texto()`.

## Segurança (não quebre isso)
- Os cabeçalhos de segurança ficam em `vercel.json`, incluindo a Content-Security-Policy.
- A CSP só aceita JavaScript de arquivos do próprio site (`script-src 'self'`). Então:
  - Nunca coloque `<script>` com código direto no HTML. Crie ou edite um arquivo em `js/` e chame com `<script src="js/arquivo.js"></script>`.
  - Nunca use atributos `onclick=`, `onload=` etc. Use `addEventListener` dentro do `js/`.
  - Nada de `eval`, `new Function` ou `javascript:` em links.
- A CSP também só aceita estilo de arquivo (`style-src 'self'`): nada de `<style>` nem `style=""` no HTML. No JavaScript, use `elemento.style`.
- Fontes, imagens e scripts vêm só do próprio site. Se for usar algo de fora (Google Fonts, vídeo do YouTube, analytics), adicione o domínio na diretiva certa da CSP em `vercel.json`, senão ele é bloqueado.
- Texto digitado pelo visitante só entra na página com `textContent`, `value` ou desenhado em canvas. Nunca em `innerHTML`.
- O que está salvo no navegador passa pela função `confere()` antes de ser usado.
- Links que abrem em nova aba usam `target="_blank" rel="noopener noreferrer"`.
- Nenhuma chave, token ou senha neste repositório: ele é público.

## Antes de publicar
- Abra o site e confira o console: erro de "Content Security Policy" significa que algo acima foi quebrado.
- Teste no celular e no computador, e confira a mensagem do WhatsApp com e sem nome de negócio.
