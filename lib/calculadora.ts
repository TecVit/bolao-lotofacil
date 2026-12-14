import { dataPrevista } from "./concursos";

/** Aposta simples da Lotofácil (15 dezenas), em centavos. */
export const PRECO_JOGO = 350;
export const TEIMOSINHAS = [3, 6, 12, 18, 24];

/** Quantos jogos cabem no dinheiro do grupo. Valores em centavos; taxa em %. */
export function calcular({ pessoas, cota, taxa, concursos }: { pessoas: number; cota: number; taxa: number; concursos: number }) {
  const arrecadado = pessoas * cota;
  // a taxa é cobrada em cada Pix, arredondada para cima para não faltar dinheiro
  const liquido = pessoas * (cota - Math.ceil((cota * taxa) / 100));
  const custoJogo = PRECO_JOGO * concursos;
  const jogos = Math.max(0, Math.floor(liquido / custoJogo));
  return { arrecadado, liquido, custoJogo, jogos, custo: jogos * custoJogo, sobra: liquido - jogos * custoJogo };
}

/** Quanto cada pessoa precisa pagar (centavos) para comprar `jogos`, já com a taxa do Pix. */
export function cotaPara({ jogos, pessoas, taxa, concursos }: { jogos: number; pessoas: number; taxa: number; concursos: number }) {
  if (!pessoas || !jogos) return 0;
  const preciso = Math.ceil((jogos * PRECO_JOGO * concursos) / pessoas);
  let cota = Math.floor(preciso / (1 - taxa / 100));
  while (cota - Math.ceil((cota * taxa) / 100) < preciso) cota++;
  return cota;
}

const combinacoes = (n: number, k: number): number => (k === 0 ? 1 : (combinacoes(n - 1, k - 1) * n) / k);
export const COMBINACOES = combinacoes(25, 15);
/** Chance de um jogo de 15 dezenas fazer exatamente `k` acertos num sorteio. */
export const chanceAcertos = (k: number) => (combinacoes(15, k) * combinacoes(10, 15 - k)) / COMBINACOES;
/** Chance de pelo menos um prêmio grande (14 ou 15) em `apostas` = jogos × concursos. */
export const chanceGrande = (apostas: number) => 1 - (1 - chanceAcertos(14) - chanceAcertos(15)) ** apostas;
/** "1 em N" */
export const umEm = (chance: number) => (chance > 0 ? `1 em ${Math.round(1 / chance).toLocaleString("pt-BR")}` : "nenhuma");
/** Quanto costuma voltar numa rodada de 24 concursos (mediana de 100 mil rodadas simuladas). */
export const RETORNO_TIPICO = 0.26;

/** Concursos previstos de `inicial` até a data `ate` (yyyy-mm-dd), agrupados por mês (yyyy-mm). */
export function porMes(inicial: number, ate: string) {
  const meses = new Map<string, { numero: number; data: string }[]>();
  for (let numero = inicial, data = dataPrevista(numero); data <= ate; data = dataPrevista(++numero)) {
    const mes = data.slice(0, 7);
    meses.set(mes, [...(meses.get(mes) ?? []), { numero, data }]);
  }
  return [...meses];
}
