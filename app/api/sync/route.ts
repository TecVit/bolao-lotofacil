import { sincronizar } from "@/lib/sync";

export const maxDuration = 30;

/**
 * Chamado pelo cron externo (cron-job.org) — protegido por CRON_SECRET.
 * Agenda sugerida (fuso America/Sao_Paulo): seg–sex `*\/10 21-22 * * 1-5`,
 * domingo `*\/10 11-12 * * 0` e uma rede de segurança `0 8,16 * * *`.
 * Quando todo concurso já sorteado está completo, retorna sem consultar as fontes.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const qs = new URL(request.url).searchParams.get("key");
  if (secret && auth !== `Bearer ${secret}` && qs !== secret) {
    return Response.json({ erro: "não autorizado" }, { status: 401 });
  }
  const info = await sincronizar();
  return Response.json(info, { headers: { "Cache-Control": "no-store" } });
}
