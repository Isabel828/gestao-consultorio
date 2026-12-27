// Testes do estoque:  node --test testes/estoque.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  adicionarEstoqueDemonstracao, ajustarLote, aplicarBaixa, consumoNoPeriodo, custoMateriais, custoMedio, disponivel, lotesDoPaciente,
  lotesEmAlerta, pacientesDoLote, planejarBaixa, registrarEntrada, situacaoEstoque, validarEntrada,
} from "../src/estoque.js";
import { criarDemonstracao } from "../src/demonstracao.js";

const HOJE = "2026-12-26";

function base() {
  return {
    produtos: [{ id: 1, nome: "Toxina", unidade: "frasco", minimo: 2 }, { id: 2, nome: "Agulha", unidade: "un.", minimo: 10 }],
    procedimentos: [{ id: 4, nome: "Toxina botulínica", preco: 1200, materiais: [{ produtoId: 1, quantidade: 1 }, { produtoId: 2, quantidade: 2 }] },
      { id: 1, nome: "Consulta", preco: 150, materiais: [] }],
    pacientes: [{ id: 7, nome: "Paula Lima" }, { id: 8, nome: "Rita Costa" }],
    lotes: [], movimentos: [],
  };
}

test("entrada cria lote e repete o mesmo lote somando", () => {
  const d = base();
  registrarEntrada(d, { produtoId: 1, lote: "ab12", validade: "2027-05-01", quantidade: 2, custoUnitario: 600 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 1, lote: "AB12", validade: "2027-05-01", quantidade: 1, custoUnitario: 600 }, HOJE, 1);
  assert.equal(d.lotes.length, 1);
  assert.equal(d.lotes[0].lote, "AB12");
  assert.equal(d.lotes[0].quantidade, 3);
  assert.equal(d.movimentos.length, 2);
  assert.throws(() => registrarEntrada(d, { produtoId: 1, lote: "AB12", validade: "2027-06-01", quantidade: 1, custoUnitario: 600 }, HOJE, 1));
});

test("validação da entrada", () => {
  assert.deepEqual(validarEntrada({ produtoId: 1, lote: "X1", validade: "2027-01-10", quantidade: 1, custoUnitario: 10 }, HOJE), []);
  assert.ok(validarEntrada({ produtoId: 1, lote: "X1", validade: "2026-12-20", quantidade: 1, custoUnitario: 10 }, HOJE).join().includes("vencido"));
  assert.equal(validarEntrada({ produtoId: 0, lote: "", validade: "", quantidade: 0, custoUnitario: NaN }, HOJE).length, 5);
});

test("baixa usa primeiro o lote que vence antes e ignora lote vencido", () => {
  const d = base();
  registrarEntrada(d, { produtoId: 1, lote: "VENCIDO", validade: "2026-12-01", quantidade: 5, custoUnitario: 500 }, "2026-01-01", 1);
  registrarEntrada(d, { produtoId: 1, lote: "TARDE", validade: "2027-09-01", quantidade: 2, custoUnitario: 650 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 1, lote: "CEDO", validade: "2027-02-01", quantidade: 1, custoUnitario: 600 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 2, lote: "AG1", validade: "2028-01-01", quantidade: 1, custoUnitario: 1.5 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 2, lote: "AG2", validade: "2028-06-01", quantidade: 50, custoUnitario: 1.5 }, HOJE, 1);
  assert.equal(disponivel(d.lotes, 1, HOJE), 3);
  const atendimento = { id: 30, pacienteId: 7, procedimentoId: 4 };
  const plano = planejarBaixa(d, atendimento, HOJE);
  assert.deepEqual(plano.faltas, []);
  assert.deepEqual(plano.usos.map((u) => [u.lote.lote, u.quantidade]), [["CEDO", 1], ["AG1", 1], ["AG2", 1]]);
  aplicarBaixa(d, atendimento, plano, HOJE, 2);
  assert.equal(d.lotes.find((l) => l.lote === "CEDO").quantidade, 0);
  assert.equal(d.lotes.find((l) => l.lote === "VENCIDO").quantidade, 5);
  assert.equal(disponivel(d.lotes, 1, HOJE), 2);
  // Rastreabilidade nos dois sentidos
  const cedo = d.lotes.find((l) => l.lote === "CEDO");
  assert.deepEqual(pacientesDoLote(d, cedo.id).map((x) => x.paciente.nome), ["Paula Lima"]);
  assert.deepEqual(lotesDoPaciente(d, 7).map((x) => x.lote.lote).sort(), ["AG1", "AG2", "CEDO"]);
  assert.equal(consumoNoPeriodo(d, HOJE, HOJE), 603);
});

test("sem material suficiente nada é baixado", () => {
  const d = base();
  registrarEntrada(d, { produtoId: 2, lote: "AG1", validade: "2028-01-01", quantidade: 10, custoUnitario: 1.5 }, HOJE, 1);
  const plano = planejarBaixa(d, { id: 1, pacienteId: 7, procedimentoId: 4 }, HOJE);
  assert.deepEqual(plano.faltas.map((f) => [f.produto.nome, f.necessario, f.disponivel]), [["Toxina", 1, 0]]);
  assert.throws(() => aplicarBaixa(d, { id: 1 }, plano, HOJE, 2));
  assert.equal(d.lotes[0].quantidade, 10);
  assert.deepEqual(planejarBaixa(d, { id: 2, pacienteId: 7, procedimentoId: 1 }, HOJE), { usos: [], faltas: [] });
});

test("situação, alertas de validade, ajuste e custo", () => {
  const d = base();
  registrarEntrada(d, { produtoId: 1, lote: "A", validade: "2027-01-10", quantidade: 1, custoUnitario: 600 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 1, lote: "B", validade: "2027-08-10", quantidade: 1, custoUnitario: 700 }, HOJE, 1);
  registrarEntrada(d, { produtoId: 2, lote: "V", validade: "2026-12-01", quantidade: 30, custoUnitario: 2 }, "2026-01-01", 1);
  const [toxina, agulha] = situacaoEstoque(d, HOJE);
  assert.equal(toxina.situacao, "OK");
  assert.equal(toxina.vencendo.length, 1);
  assert.equal(agulha.situacao, "ZERADO");
  assert.equal(agulha.vencida, 30);
  assert.deepEqual(lotesEmAlerta(d, HOJE).map((x) => [x.lote.lote, x.vencido]), [["V", true], ["A", false]]);
  const mov = ajustarLote(d, d.lotes[0].id, 0, "Frasco quebrado", HOJE, 1);
  assert.equal(mov.quantidade, -1);
  assert.equal(situacaoEstoque(d, HOJE)[0].situacao, "BAIXO");
  assert.equal(ajustarLote(d, d.lotes[1].id, 1, "Contagem", HOJE, 1), null);
  assert.equal(custoMedio(d, 1), 650);
  assert.equal(custoMateriais(d, d.procedimentos[0]), 654);
});

test("estoque da demonstração é coerente com os atendimentos", () => {
  const d = criarDemonstracao(HOJE);
  // Nenhum lote negativo e cada saída aponta para um atendimento realizado
  assert.ok(d.lotes.every((l) => l.quantidade >= 0));
  const realizados = new Set(d.atendimentos.filter((a) => a.status === "REALIZADO").map((a) => a.id));
  const saidas = d.movimentos.filter((m) => m.tipo === "SAIDA");
  assert.ok(saidas.length > 100);
  assert.ok(saidas.every((m) => realizados.has(m.atendimentoId)));
  // O saldo de cada lote é a soma das movimentações dele
  for (const l of d.lotes) {
    const soma = d.movimentos.filter((m) => m.loteId === l.id).reduce((t, m) => t + m.quantidade, 0);
    assert.equal(Math.round(soma * 1000) / 1000, l.quantidade, `lote ${l.lote}`);
  }
  // Nenhum material foi usado depois da validade
  assert.ok(saidas.every((m) => d.lotes.find((l) => l.id === m.loteId).validade >= m.data));
  // Alertas da demonstração: um produto abaixo do mínimo, um lote vencendo e um vencido
  assert.equal(situacaoEstoque(d, HOJE).filter((x) => x.situacao !== "OK").length, 1);
  const alertas = lotesEmAlerta(d, HOJE);
  assert.equal(alertas.filter((x) => x.vencido).length, 1);
  assert.equal(alertas.filter((x) => !x.vencido).length, 1);
  assert.ok(d.usuarios.length === 2 && d.historico.length > 0);
});

test("estoque de outra data também fecha sem lote negativo", () => {
  const d = adicionarEstoqueDemonstracao(criarDemonstracao("2027-03-15"), "2027-03-15");
  assert.ok(d.lotes.every((l) => l.quantidade >= 0));
});
