// Testes de confirmação e satisfação:  node --test testes/satisfacao.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  calcularNPS, classificarNota, faltasPorConfirmacao, mensagemPesquisa, notaPorProcedimento, npsPorMes, pesquisasPendentes,
  registrarPesquisa, remarcar, resumoDoDia, situacaoConfirmacao, zonaNPS,
} from "../src/satisfacao.js";
import { criarDemonstracao } from "../src/demonstracao.js";

const HOJE = "2026-12-27";

test("situação da confirmação", () => {
  assert.equal(situacaoConfirmacao({}), "SEM_LEMBRETE");
  assert.equal(situacaoConfirmacao({ lembreteEm: HOJE }), "AGUARDANDO");
  assert.equal(situacaoConfirmacao({ lembreteEm: HOJE, confirmacao: "CONFIRMADO" }), "CONFIRMADO");
});

test("faltas de quem confirmou e de quem não confirmou", () => {
  const at = [
    { data: "2026-12-10", status: "REALIZADO", confirmacao: "CONFIRMADO" },
    { data: "2026-12-11", status: "FALTOU", confirmacao: "CONFIRMADO" },
    { data: "2026-12-12", status: "REALIZADO", confirmacao: "CONFIRMADO" },
    { data: "2026-12-13", status: "REALIZADO", confirmacao: "CONFIRMADO" },
    { data: "2026-12-14", status: "FALTOU" },
    { data: "2026-12-15", status: "REALIZADO" },
    { data: "2026-12-20", status: "AGENDADO", confirmacao: "CONFIRMADO" },
    { data: "2026-11-01", status: "FALTOU" },
  ];
  const r = faltasPorConfirmacao(at, "2026-12-01", HOJE);
  assert.deepEqual(r.confirmados, { total: 4, faltas: 1, taxa: 25 });
  assert.deepEqual(r.naoConfirmados, { total: 2, faltas: 1, taxa: 50 });
});

test("resumo do dia", () => {
  const at = [
    { data: HOJE, hora: "14:00", status: "AGENDADO", lembreteEm: "2026-12-26" },
    { data: HOJE, hora: "09:00", status: "REALIZADO" },
    { data: HOJE, hora: "10:00", status: "AGENDADO", confirmacao: "CONFIRMADO", lembreteEm: "2026-12-26" },
    { data: HOJE, hora: "16:00", status: "AGENDADO" },
    { data: "2026-12-28", hora: "09:00", status: "AGENDADO" },
  ];
  const r = resumoDoDia(at, HOJE);
  assert.deepEqual(r.lista.map((a) => a.hora), ["09:00", "10:00", "14:00", "16:00"]);
  assert.deepEqual([r.total, r.realizados, r.confirmados, r.aguardando, r.semLembrete], [4, 1, 1, 1, 1]);
});

test("remarcar limpa lembrete e confirmação e respeita conflito", () => {
  const a = { id: 1, data: "2026-12-28", hora: "09:00", status: "AGENDADO", lembreteEm: HOJE, confirmacao: "CONFIRMADO" };
  const outro = { id: 2, data: "2026-12-29", hora: "10:00", status: "AGENDADO" };
  assert.throws(() => remarcar(a, "2026-12-29", "10:00", [a, outro]), /horário/);
  const anterior = remarcar(a, "2026-12-30", "11:00", [a, outro]);
  assert.deepEqual(anterior, { data: "2026-12-28", hora: "09:00" });
  assert.equal(a.confirmacao, null);
  assert.equal(a.lembreteEm, null);
});

test("NPS: grupos, cálculo e zonas", () => {
  assert.deepEqual([10, 9, 8, 7, 6, 0].map(classificarNota), ["PROMOTOR", "PROMOTOR", "NEUTRO", "NEUTRO", "DETRATOR", "DETRATOR"]);
  const r = calcularNPS([10, 10, 9, 8, 6].map((nota) => ({ nota })));
  assert.equal(r.nps, 40);   // 60% promotores - 20% detratores
  assert.equal(r.media, 8.6);
  assert.equal(calcularNPS([]).nps, null);
  assert.equal(calcularNPS([{ nota: 3 }, { nota: 2 }]).nps, -100);
  assert.deepEqual([80, 60, 10, -5, null].map(zonaNPS), ["zona de excelência", "zona de qualidade", "zona de aperfeiçoamento", "zona crítica", "sem respostas"]);
});

test("registro da nota e pendências", () => {
  const dados = {
    procedimentos: [{ id: 6, nome: "Microagulhamento" }],
    atendimentos: [
      { id: 1, pacienteId: 3, procedimentoId: 6, data: "2026-12-26", hora: "10:00", status: "REALIZADO" },
      { id: 2, pacienteId: 4, procedimentoId: 6, data: "2026-12-10", hora: "10:00", status: "REALIZADO" },
      { id: 3, pacienteId: 5, procedimentoId: 6, data: "2026-12-26", hora: "11:00", status: "FALTOU" },
    ],
    pesquisas: [],
  };
  assert.deepEqual(pesquisasPendentes(dados, HOJE).map((a) => a.id), [1]);
  assert.throws(() => registrarPesquisa(dados, dados.atendimentos[0], 11, "", HOJE, 2));
  assert.throws(() => registrarPesquisa(dados, dados.atendimentos[0], 8.5, "", HOJE, 2));
  registrarPesquisa(dados, dados.atendimentos[0], 9, "  Ótimo atendimento ", HOJE, 2);
  assert.equal(dados.pesquisas[0].comentario, "Ótimo atendimento");
  assert.throws(() => registrarPesquisa(dados, dados.atendimentos[0], 10, "", HOJE, 2), /já tem nota/);
  assert.deepEqual(pesquisasPendentes(dados, HOJE), []);
  assert.deepEqual(notaPorProcedimento(dados, dados.pesquisas), [{ procedimento: "Microagulhamento", respostas: 1, media: 9, nps: 100 }]);
});

test("mensagem de pesquisa", () => {
  const m = mensagemPesquisa("Clínica Modelo", { nome: "Larissa Souza" }, { nome: "Limpeza de pele" });
  assert.ok(m.startsWith("Olá, Larissa!"));
  assert.ok(m.includes("*0 a 10*") && m.includes("limpeza de pele"));
  assert.ok(m.split("\n").every((l) => !/^\s*[-*•]\s/.test(l)));
});

test("demonstração: quem confirma falta menos e as pesquisas apontam para atendimentos realizados", () => {
  const d = criarDemonstracao(HOJE);
  const r = faltasPorConfirmacao(d.atendimentos, "2026-06-01", HOJE);
  assert.ok(r.confirmados.taxa < r.naoConfirmados.taxa);
  const realizados = new Map(d.atendimentos.filter((a) => a.status === "REALIZADO").map((a) => [a.id, a]));
  assert.ok(d.pesquisas.length > 40);
  for (const p of d.pesquisas) {
    const a = realizados.get(p.atendimentoId);
    assert.ok(a, "pesquisa sem atendimento realizado");
    assert.ok(p.data >= a.data && p.data <= HOJE);
    assert.equal(p.pacienteId, a.pacienteId);
  }
  assert.equal(new Set(d.pesquisas.map((p) => p.atendimentoId)).size, d.pesquisas.length);
  assert.ok(d.atendimentos.every((a) => !a.lembreteEm || a.lembreteEm <= HOJE));
  assert.equal(npsPorMes(d.pesquisas, HOJE, 6).length, 6);
});
