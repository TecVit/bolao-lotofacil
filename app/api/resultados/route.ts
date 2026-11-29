import { connection } from "next/server";
import { lerEstado, lerResultados } from "@/lib/store";
import { sincronizar } from "@/lib/sync";
import { concursos, jaSorteado } from "@/lib/concursos";

/** Intervalo mínimo entre sincronizações disparadas por visitantes (o cron é a via principal). */
const MIN_ENTRE_SYNC = 2 * 60_000;

/**
 * Leitura para o site quando o Firebase client não está configurado
 * (ou como fallback). Se faltar algum concurso já sorteado e a última
 * verificação for antiga, sincroniza na hora.
 */
export async function GET() {
  await connection();
  let [resultados, estado] = await Promise.all([lerResultados(), lerEstado()]);
  const tem = new Set(resultados.map((r) => r.numero));
  const faltando = concursos.some((n) => jaSorteado(n) && !tem.has(n));
  if (faltando && Date.now() - (estado?.verificadoEm ?? 0) > MIN_ENTRE_SYNC) {
    await sincronizar().catch(() => null);
    [resultados, estado] = await Promise.all([lerResultados(), lerEstado()]);
  }
  return Response.json(
    { resultados: resultados.sort((a, b) => a.numero - b.numero), estado },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
