# Caverna da Tech — regras do site

Site estático: `index.html` + scripts em `js/`. Publicado na Vercel a partir da branch `main`.

## Marca
- O nome é **Caverna da Tech** (não "Caverna da Tecnologia").
- Logo: caverna com cérebro neon (metade orgânica, metade circuito) e o nome em prata com TECH verde inclinado. Arquivos em `img/` (símbolo, logo completa, favicon, imagem de compartilhamento) e vídeo da abertura em `video/`.
- Paleta: fundo preto (#050706), verde neon (#2BDC74), prata nos títulos (gradiente `--chrome`). Tudo em `:root` no `<style>`.
- Fonte da marca: Orbitron (embutida). Títulos: Big Shoulders Display. Texto: Schibsted Grotesk.
- Animações ficam em `js/efeitos.js` e no bloco de CSS "CAVERNA DA TECH: brilho, movimento e marca". Toda animação nova precisa respeitar `prefers-reduced-motion`.
- O e-mail não aparece no site. Contato só pelo WhatsApp.

## Segurança (não quebre isso)
- Os cabeçalhos de segurança ficam em `vercel.json`, incluindo a Content-Security-Policy.
- A CSP só aceita JavaScript de arquivos do próprio site (`script-src 'self'`). Então:
  - Nunca coloque `<script>` com código direto no HTML. Crie ou edite um arquivo em `js/` e chame com `<script src="js/arquivo.js"></script>`.
  - Nunca use atributos `onclick=`, `onload=` etc. Use `addEventListener` dentro do `js/`.
  - Nada de `eval`, `new Function` ou `javascript:` em links.
- Fontes e imagens vêm embutidas (`data:`) ou do próprio site. Se for usar algo de fora (Google Fonts, vídeo do YouTube, analytics), adicione o domínio na diretiva certa da CSP em `vercel.json`, senão ele é bloqueado.
- Texto digitado pelo visitante só entra na página com `textContent` ou passando pela função `esc()` antes de `innerHTML`.
- Links que abrem em nova aba usam `target="_blank" rel="noopener noreferrer"`.
- Nenhuma chave, token ou senha neste repositório: ele é público.

## Antes de publicar
- Abra o site e confira o console: erro de "Content Security Policy" significa que algo acima foi quebrado.
- Teste o tema claro e o escuro, e o celular.
