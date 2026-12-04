# Caverna da Tech — regras do site

Site estático: `index.html` + scripts em `js/`. Publicado na Vercel a partir da branch `main`.

## Marca
- O nome é **Caverna da Tech** (não "Caverna da Tecnologia").
- Símbolo: entrada de caverna verde com uma fogueira em pixels (laranja #FFA62B, lima #C8FF4D). Cores do site em `:root` no `<style>`.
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
