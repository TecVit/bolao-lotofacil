/** Barra horizontal proporcional (decorativa: o valor sempre vai escrito ao lado). */
export function Barra({ parte, forte = true }: { parte: number; forte?: boolean }) {
  return (
    <span aria-hidden className="block h-2.5 overflow-hidden rounded-r bg-bola/50">
      <span className={`block h-full rounded-r ${forte ? "bg-roxo" : "bg-texto-3"}`} style={{ width: `${Math.min(100, Math.max(0, parte * 100))}%` }} />
    </span>
  );
}
