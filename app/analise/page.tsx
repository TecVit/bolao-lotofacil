import type { Metadata } from "next";
import Link from "next/link";
import { Barra } from "@/components/Barra";
import { BotaoTema } from "@/components/BotaoTema";
import { Trevo } from "@/components/Trevo";
import { chanceAcertos, chanceGrande, PRECO_JOGO, umEm } from "@/lib/calculadora";
import { moeda } from "@/lib/concursos";

export const metadata: Metadata = {
  title: "Análise · Bolão Lotofácil",
  description: "Valeu a pena? Quanto voltou, quais são as chances e o que realmente ajuda.",
};

/** Rodada 3831 a 3853 (23 sorteios, 15 jogos): quanto ganhamos em cada concurso, em R$. */
const PRIMEIRO = 3831;
const GANHOS = [21, 7, 14, 7, 7, 7, 14, 21, 7, 21, 0, 14, 21, 0, 7, 7, 14, 21, 7, 14, 0, 14, 7];
const JOGOS = 15;
const POR_SORTEIO = (JOGOS * PRECO_JOGO) / 100;
const GASTO = POR_SORTEIO * GANHOS.length;
const VOLTOU = GANHOS.reduce((a, b) => a + b, 0);
const pct = (v: number) => `${Math.round(v * 100)}%`;

const PREMIOS: [number, string][] = [[11, "R$ 7"], [12, "R$ 14"], [13, "R$ 35"], [14, "cerca de R$ 1.850"], [15, "cerca de R$ 1,2 milhão"]];
const OPCOES = [3, 4, 7, 10, 15];

export default function PaginaAnalise() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-[max(env(safe-area-inset-top),12px)] pb-16">
      <header className="mb-4 flex items-end justify-between px-1 pt-3">
        <div>
          <Link href="/" className="legenda flex items-center gap-1 text-[13px] font-semibold text-roxo"><Trevo className="size-4" />Bolão Lotofácil</Link>
          <h1 className="display text-[30px] font-bold sm:text-[34px]">Valeu a pena?</h1>
        </div>
        <BotaoTema />
      </header>

      <section className="rounded-[24px] bg-gradient-to-br from-[#b23aa8] to-[#5e0058] p-5 text-white">
        <p className="display tabular text-[36px] font-bold">Voltou {pct(VOLTOU / GASTO)}</p>
        <p className="mt-1 text-[15px] text-white/90">
          Gastamos {moeda(GASTO)} e ganhamos {moeda(VOLTOU)}. Como investimento, não valeu: perdemos {moeda(GASTO - VOLTOU)}.
        </p>
        <p className="mt-2 text-[13px] text-white/80">{JOGOS} jogos em {GANHOS.length} sorteios, do concurso {PRIMEIRO} ao {PRIMEIRO + GANHOS.length - 1}. O último da rodada (3854) não entrou.</p>
      </section>

      <Titulo sub={`Cada sorteio custou ${moeda(POR_SORTEIO)} (barra cheia). O melhor deles devolveu ${moeda(Math.max(...GANHOS))}.`}>Nenhum sorteio se pagou</Titulo>
      <ul className="cartao tabular grid gap-x-8 gap-y-2 p-5 text-[13px] sm:grid-cols-2">
        {GANHOS.map((g, i) => (
          <li key={i} className="grid grid-cols-[40px_1fr_52px] items-center gap-3">
            <span className="text-texto-2">{PRIMEIRO + i}</span>
            <Barra parte={g / POR_SORTEIO} />
            <span className="text-right font-semibold">R$ {g}</span>
          </li>
        ))}
      </ul>

      <Titulo sub="Simulamos 100 mil rodadas com os nossos jogos.">Foi azar? Só um pouco</Titulo>
      <div className="cartao grid gap-4 p-5 sm:grid-cols-3">
        <Dado valor="26%" texto="é o que costuma voltar. Nós tivemos 21%." />
        <Dado valor="8 em 10" texto="rodadas devolvem entre 20% e 32% do que foi gasto." />
        <Dado valor="1,6%" texto="das rodadas dão lucro, quase sempre por causa de um 14 ou 15." />
      </div>

      <Titulo sub="Chance de um jogo de 15 dezenas em um sorteio.">É fácil mesmo?</Titulo>
      <Tabela cabecalho={["Acertos", "Chance", "Prêmio"]} linhas={PREMIOS.map(([k, premio]) => [String(k), umEm(chanceAcertos(k)), premio])} />
      <p className="mt-3 px-1 text-[14px] text-texto-2">
        É fácil ganhar alguma coisa: com 15 jogos, sai prêmio em 83% dos sorteios. Só que quase sempre são R$ 7 ou R$ 14. O prêmio máximo é 15 vezes mais provável que o da Mega-Sena, mas continua muito raro.
      </p>

      <Titulo sub="Rodada de 24 concursos. A barra é a chance de fazer 14 ou 15 acertos.">O que aumenta a chance</Titulo>
      <ul className="cartao tabular grid gap-3 p-5 text-[13px]">
        {OPCOES.map((j) => (
          <li key={j} className="grid grid-cols-[84px_1fr_76px] items-center gap-3">
            <span><b>{j} jogos</b><span className="block text-[12px] text-texto-2">{moeda((j * 24 * PRECO_JOGO) / 100)}</span></span>
            <Barra parte={chanceGrande(j * 24) / chanceGrande(OPCOES.at(-1)! * 24)} />
            <span className="text-right font-semibold">{umEm(chanceGrande(j * 24))}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 px-1 text-[14px] text-texto-2">O que conta é o total de apostas (jogos × concursos). O dobro de apostas dá quase o dobro da chance, e também o dobro do gasto.</p>

      <Titulo>O que ajuda e o que não ajuda</Titulo>
      <div className="grid gap-3 sm:grid-cols-2">
        <Lista titulo="Ajuda" itens={[
          "Chamar mais gente: mais jogos sem subir a cota.",
          "Guardar os prêmios pequenos para a rodada seguinte: costuma render uns 25% a mais de jogos.",
          "Usar jogos bem diferentes entre si, para não repetir aposta.",
        ]} />
        <Lista titulo="Não ajuda" itens={[
          "Números “quentes” ou “atrasados”: cada sorteio começa do zero.",
          "Jogo de 16 dezenas: custa igual a 16 jogos simples, com a mesma chance de 15 acertos e mais risco de não voltar nada.",
          "Trocar muitos concursos por muitos jogos: com o mesmo dinheiro, a chance é praticamente a mesma.",
        ]} />
      </div>

      <section className="cartao mt-6 p-5">
        <h2 className="titulo text-[20px] font-bold">Nossa sugestão</h2>
        <p className="mt-2 text-[15px]">
          R$ 20 por pessoa, jogos simples de 15 dezenas, 24 concursos, e crescer trazendo gente. É diversão: o esperado é perder a maior parte do valor.
        </p>
        <Link href="/calculadora" className="pressionavel mt-4 inline-block rounded-2xl bg-[#930089] px-5 py-3 text-[15px] font-semibold text-white">Abrir a calculadora</Link>
      </section>
      <p className="mt-3 px-1 text-[12px] text-texto-2">
        Prêmios de 14 e 15 acertos: valor do meio nos últimos 300 concursos até 13/12/2026. Eles mudam a cada sorteio. A simulação usa esses valores e não garante resultado.
      </p>
    </main>
  );
}

function Titulo({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mt-7 mb-2 px-1">
      <h2 className="titulo text-[20px] font-bold">{children}</h2>
      {sub && <p className="mt-0.5 text-[13px] text-texto-2">{sub}</p>}
    </div>
  );
}

function Dado({ valor, texto }: { valor: string; texto: string }) {
  return <p className="text-[13px] text-texto-2"><b className="titulo tabular block text-[24px] text-texto">{valor}</b>{texto}</p>;
}

function Tabela({ cabecalho, linhas }: { cabecalho: string[]; linhas: string[][] }) {
  return (
    <div className="cartao overflow-x-auto px-5 py-2">
      <table className="tabular w-full text-[14px]">
        <thead><tr className="text-left text-[12px] text-texto-2">{cabecalho.map((c) => <th key={c} className="py-2 font-semibold">{c}</th>)}</tr></thead>
        <tbody>{linhas.map((l) => <tr key={l[0]} className="border-t border-linha">{l.map((c, i) => <td key={i} className={`py-2.5 pr-2 ${i === 0 ? "font-bold" : ""}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <div className="cartao p-5">
      <h3 className="font-bold">{titulo}</h3>
      <ul className="mt-2 grid list-disc gap-2 pl-4 text-[14px] text-texto-2">{itens.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
