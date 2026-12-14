"use client";
import { useState } from "react";
import Link from "next/link";
import { Barra } from "./Barra";
import { BotaoTema } from "./BotaoTema";
import { Trevo } from "./Trevo";
import { calcular, chanceGrande, cotaPara, porMes, PRECO_JOGO, RETORNO_TIPICO, TEIMOSINHAS, umEm } from "@/lib/calculadora";
import { CONCURSO_FINAL, dataPrevista, formatarData, moeda } from "@/lib/concursos";

const PRIMEIRO = CONCURSO_FINAL + 1;
const MESES = porMes(PRIMEIRO, "2027-12-31");
const TODOS = MESES.flatMap(([, lista]) => lista);
const GRUPOS = [5, 10, 15, 20, 30, 40, 50, 60];
const reais = (centavos: number) => moeda(centavos / 100);
const nomeMes = (mes: string) => formatarData(`${mes}-01`, { month: "long", year: "numeric" });
const numero = (s: string) => Math.max(0, Number(s.replace(",", ".")) || 0);
const jogosTexto = (n: number) => `${n} ${n === 1 ? "jogo" : "jogos"}`;

export function Calculadora() {
  const [modo, setModo] = useState<"valor" | "jogos">("valor");
  const [pessoas, setPessoas] = useState("15");
  const [valor, setValor] = useState("20");
  const [meta, setMeta] = useState("4");
  const [taxa, setTaxa] = useState("1");
  const [inicio, setInicio] = useState(PRIMEIRO);
  const [duracao, setDuracao] = useState(24);

  const n = Math.min(1000, Math.floor(numero(pessoas)));
  const t = Math.min(50, numero(taxa));
  const jogosMeta = Math.min(1000, Math.floor(numero(meta)));
  // nos dois modos a conta sai da cota: digitada, ou a necessária para comprar a meta de jogos
  const cotaDe = (p: number, concursos: number) =>
    modo === "valor" ? Math.round(numero(valor) * 100) : cotaPara({ jogos: jogosMeta, pessoas: p, taxa: t, concursos });
  const conta = (p: number, concursos: number) => {
    const cota = cotaDe(p, concursos);
    const c = calcular({ pessoas: p, cota, taxa: t, concursos });
    return { ...c, cota, chance: chanceGrande(c.jogos * concursos) };
  };

  const r = conta(n, duracao);
  const fim = inicio + duracao - 1;
  const proximo = cotaPara({ jogos: r.jogos + 1, pessoas: n, taxa: t, concursos: duracao });
  const porPessoaLiquido = n ? r.liquido / n : 0;
  const faltamPessoas = porPessoaLiquido > 0 ? Math.ceil(((r.jogos + 1) * r.custoJogo) / porPessoaLiquido) - n : 0;

  const grupos = [...new Set([...GRUPOS, ...(n ? [n] : [])])].sort((a, b) => a - b).map((p) => ({ p, ...conta(p, duracao) }));
  const maior = Math.max(...grupos.map((g) => (modo === "valor" ? g.chance : g.cota)), 1e-9);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-[max(env(safe-area-inset-top),12px)] pb-16">
      <header className="mb-4 flex items-end justify-between px-1 pt-3">
        <div>
          <Link href="/" className="legenda flex items-center gap-1 text-[13px] font-semibold text-roxo"><Trevo className="size-4" />Bolão Lotofácil</Link>
          <h1 className="display text-[30px] font-bold sm:text-[34px]">Calculadora</h1>
        </div>
        <BotaoTema />
      </header>

      <section className="cartao p-5">
        <div role="group" aria-label="O que você já sabe" className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-bola/70 p-1">
          {([["valor", "Sei quanto cada um paga"], ["jogos", "Sei quantos jogos quero"]] as const).map(([m, rotulo]) => (
            <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)}
              className={`pressionavel rounded-full px-2 py-2 text-[13px] font-semibold ${modo === m ? "bg-elev text-roxo" : "text-texto-2"}`}>{rotulo}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Campo rotulo="Pessoas" valor={pessoas} onMudar={setPessoas} modo="numeric" />
          {modo === "valor"
            ? <Campo rotulo="Cada um paga (R$)" valor={valor} onMudar={setValor} />
            : <Campo rotulo="Quantos jogos" valor={meta} onMudar={setMeta} modo="numeric" />}
          <Campo rotulo="Taxa do Pix (%)" valor={taxa} onMudar={setTaxa} />
          <label className="block">
            <span className="mb-1 block text-[12px] font-semibold text-texto-2">Começa em</span>
            <select value={inicio} onChange={(e) => setInicio(Number(e.target.value))} className={CAMPO}>
              {TODOS.map((c) => <option key={c.numero} value={c.numero}>{formatarData(c.data, { day: "2-digit", month: "2-digit", year: "2-digit" })} · {c.numero}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section aria-live="polite" className="mt-4 rounded-[24px] bg-gradient-to-br from-[#b23aa8] to-[#5e0058] p-5 text-white">
        <p className="display tabular text-[32px] font-bold sm:text-[36px]">{jogosTexto(r.jogos)}, {reais(r.cota)} cada um</p>
        <p className="mt-1 text-[14px] text-white/85">
          {duracao} concursos ({inicio} a {fim}), de {formatarData(dataPrevista(inicio), DIA)} a {formatarData(dataPrevista(fim), DIA)}
        </p>
        <dl className="tabular mt-4 grid grid-cols-2 gap-x-2 gap-y-3 text-[14px] sm:grid-cols-3">
          <Numero rotulo="Total arrecadado" valor={reais(r.arrecadado)} />
          <Numero rotulo="Custo dos jogos" valor={reais(r.custo)} />
          <Numero rotulo="Sobra" valor={reais(r.sobra)} />
          <Numero rotulo="Por pessoa, por sorteio" valor={reais(r.cota / duracao)} />
          <Numero rotulo="Chance de 14 ou 15" valor={umEm(r.chance)} />
          <Numero rotulo="Costuma voltar" valor={`cerca de R$ ${Math.round((r.custo * RETORNO_TIPICO) / 100).toLocaleString("pt-BR")}`} />
        </dl>
      </section>
      {modo === "valor" && n > 0 && porPessoaLiquido > 0 && (
        <p className="mt-3 rounded-xl bg-ouro/15 px-4 py-3 text-[14px]">
          <b>Para ter mais 1 jogo:</b> {faltamPessoas === 1 ? "falta 1 pessoa" : `faltam ${faltamPessoas} pessoas`}, ou subir a cota para {reais(proximo)}.
          A chance vai para {umEm(chanceGrande((r.jogos + 1) * duracao))}.
        </p>
      )}

      <h2 className="titulo mt-6 px-1 text-[20px] font-bold">{modo === "valor" ? "Mais gente, mais chance" : "Mais gente, mais barato"}</h2>
      <p className="mb-2 px-1 text-[13px] text-texto-2">
        {modo === "valor"
          ? `Chance de fazer 14 ou 15 acertos na rodada, com ${reais(r.cota)} por pessoa. Toque para escolher.`
          : `Quanto cada um paga para comprar ${jogosTexto(jogosMeta)}. Toque para escolher.`}
      </p>
      <section className="cartao grid gap-0.5 p-2">
        {grupos.map((g) => (
          <button key={g.p} type="button" aria-pressed={g.p === n} onClick={() => setPessoas(String(g.p))}
            className={`pressionavel tabular grid grid-cols-[84px_1fr_92px] items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] ${g.p === n ? "bg-roxo-suave" : "hover:bg-bola/40"}`}>
            <span className="font-semibold">{g.p} {g.p === 1 ? "pessoa" : "pessoas"}</span>
            <Barra parte={(modo === "valor" ? g.chance : g.cota) / maior} />
            <span className="text-right">
              {modo === "valor" ? <><b>{umEm(g.chance)}</b><span className="block text-[12px] text-texto-2">{jogosTexto(g.jogos)}</span></> : <b>{reais(g.cota)}</b>}
            </span>
          </button>
        ))}
      </section>

      <h2 className="titulo mt-6 mb-2 px-1 text-[20px] font-bold">Quantos concursos?</h2>
      <section className="cartao grid gap-1 p-2">
        {TEIMOSINHAS.map((c) => {
          const x = conta(n, c);
          return (
            <button key={c} type="button" aria-pressed={c === duracao} onClick={() => setDuracao(c)}
              className={`pressionavel tabular grid grid-cols-[1.2fr_1fr_1fr] items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[14px] ${c === duracao ? "bg-roxo-suave" : "hover:bg-bola/40"}`}>
              <span><b>{c}</b> concursos<span className="block text-[12px] text-texto-2">até {formatarData(dataPrevista(inicio + c - 1), DIA)}</span></span>
              <span className="text-right font-semibold">{jogosTexto(x.jogos)}<span className="block text-[12px] font-normal text-texto-2">{reais(x.cota)} cada um</span></span>
              <span className="text-right">{umEm(x.chance)}<span className="block text-[12px] text-texto-2">sobra {reais(x.sobra)}</span></span>
            </button>
          );
        })}
      </section>
      <p className="mt-2 px-1 text-[12px] text-texto-2">
        Jogo de 15 dezenas a {reais(PRECO_JOGO)} por concurso. A taxa do Pix é uma estimativa. “Costuma voltar” vem de rodadas simuladas e não é garantia: <Link href="/analise" className="font-semibold text-roxo underline underline-offset-2">veja a análise</Link>.
      </p>

      <h2 className="titulo mt-6 mb-2 px-1 text-[20px] font-bold">Concursos previstos</h2>
      <section className="cartao divide-y divide-linha px-5">
        {MESES.map(([mes, lista]) => (
          <details key={mes}>
            <summary className="cursor-pointer py-3.5 text-[15px] font-semibold">
              {nomeMes(mes)} <span className="tabular font-normal text-texto-2">· {lista.length} concursos</span>
            </summary>
            <ul className="tabular grid grid-cols-2 gap-1.5 pb-4 text-[13px] sm:grid-cols-4">
              {lista.map((c) => (
                <li key={c.numero} className={`rounded-lg px-2.5 py-1.5 ${c.numero >= inicio && c.numero <= fim ? "bg-roxo-suave font-semibold" : "bg-bola/40 text-texto-2"}`}>
                  {formatarData(c.data, { weekday: "short", day: "2-digit" })} · {c.numero}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
      <p className="mt-2 px-1 text-[12px] text-texto-2">
        Previsão: segunda a sexta e domingo, pulando feriados. A Caixa confirma mês a mês, e a pausa da Lotofácil da Independência (setembro) ainda não entrou.
      </p>
    </main>
  );
}

const DIA = { day: "2-digit", month: "2-digit", year: "numeric" } as const;
const CAMPO = "w-full rounded-xl border border-linha bg-bola/40 px-3 py-3 text-[16px] outline-none focus:border-roxo";

function Campo({ rotulo, valor, onMudar, modo = "decimal" }: { rotulo: string; valor: string; onMudar: (v: string) => void; modo?: "decimal" | "numeric" }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-texto-2">{rotulo}</span>
      <input inputMode={modo} value={valor} onChange={(e) => onMudar(e.target.value)} className={CAMPO} />
    </label>
  );
}

function Numero({ rotulo, valor }: { rotulo: string; valor: string }) {
  return <div><dt className="text-[12px] text-white/75">{rotulo}</dt><dd className="font-semibold">{valor}</dd></div>;
}
