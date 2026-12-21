# Legacy Tintas: instruções para o Claude

Sistema visual: ver `DESIGN.md` (tokens em `src/index.css`).

## Sites e interfaces: usar as skills de design

Sempre que for criar ou refazer um site, landing page ou qualquer interface:

1. Antes de escrever código, rode a skill `frontend-design:frontend-design` para definir a direção visual.
2. Rode a skill `design:design-system` para definir e documentar a base visual (cores, tipografia,
   espaçamentos, componentes) antes de montar as telas.
3. Use a skill `impeccable` (em `.claude/skills/impeccable`, copiada do projeto de código aberto) para a direção e o
   acabamento: leia `reference/craft-floor.md` antes de mexer em qualquer tela e o guia do comando que servir
   (`bolder`, `polish`, `layout`, `typeset`...). O programa auxiliar dela (`scripts/impeccable`) baixa e roda um
   executável de fora: só use se o dono do projeto pedir; sem ele, a skill manda ler os guias direto, e funciona.
4. Ao terminar, rode `design:design-system` de novo para auditar o que foi feito e corrigir inconsistências.
5. Em qualquer tarefa, confira a lista de skills disponíveis antes de começar: se alguma serve, use.
