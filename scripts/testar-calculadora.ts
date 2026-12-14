import assert from "node:assert/strict";
import { calcular, chanceAcertos, chanceGrande, COMBINACOES, cotaPara, porMes } from "../lib/calculadora";
import { dataPrevista } from "../lib/concursos";

const base = { pessoas: 15, cota: 2000, taxa: 0, concursos: 24 };
assert.deepEqual(calcular(base), { arrecadado: 30000, liquido: 30000, custoJogo: 8400, jogos: 3, custo: 25200, sobra: 4800 });
assert.equal(calcular({ ...base, taxa: 1 }).sobra, 4500);
assert.equal(calcular({ ...base, pessoas: 0 }).jogos, 0);

// datas reais já sorteadas e viradas de mês/ano
assert.equal(dataPrevista(3851), "2026-12-10");
assert.equal(dataPrevista(3855), "2026-12-15");
assert.equal(dataPrevista(3868), "2027-01-03");
assert.equal(dataPrevista(3878), "2027-01-14");
const meses = new Map(porMes(3855, "2027-01-31"));
assert.equal(meses.get("2026-12")!.length, 13);
assert.equal(meses.get("2027-01")!.length, 25);

// inverso: a cota calculada paga os jogos, e um centavo a menos não paga
for (const [jogos, pessoas, taxa] of [[3, 15, 1], [15, 64, 1], [7, 30, 0], [4, 17, 2.5], [1, 1, 50]]) {
  const d = { pessoas, taxa, concursos: 24 };
  const cota = cotaPara({ ...d, jogos });
  assert.ok(calcular({ ...d, cota }).jogos >= jogos);
  assert.ok(calcular({ ...d, cota: cota - 1 }).jogos < jogos);
}

// probabilidades oficiais da Lotofácil
assert.equal(COMBINACOES, 3268760);
assert.deepEqual([11, 12, 13, 14, 15].map((k) => Math.round(1 / chanceAcertos(k))), [11, 60, 692, 21792, 3268760]);
assert.equal(Math.round(1 / chanceGrande(72)), 301);
console.log("Calculadora: tudo certo.");
