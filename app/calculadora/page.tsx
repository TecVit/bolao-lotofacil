import type { Metadata } from "next";
import { Calculadora } from "@/components/Calculadora";

export const metadata: Metadata = {
  title: "Calculadora · Bolão Lotofácil",
  description: "Quantos jogos e concursos cabem no valor que o grupo quer pagar.",
};

export default function PaginaCalculadora() {
  return <Calculadora />;
}
