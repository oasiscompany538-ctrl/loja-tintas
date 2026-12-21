/**
 * Fita crepe na emenda entre duas demãos, como o pintor passa para o barrado sair reto.
 * Fica sobre a linha de cima da seção; a ponta direita é rasgada.
 */
export function Tape({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`tape pointer-events-none absolute left-0 top-0 z-20 -translate-y-1/2 ${className}`} />
}
