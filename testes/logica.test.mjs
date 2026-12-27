// Testes das regras do sistema:  node --test testes/logica.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  comparecimentoPorMes, conversaoPorOrigem, diagnostico, historicoRetornos, mensagemReativacao, perfilPacientes, resumoFidelizacao, diferencaDias, faturamentoPorMes, formatarData, formatarTelefone, gerarDemonstracao,
  indicadores, linkWhatsApp, mensagemCobranca, mensagemLembrete, mensagemOrcamento, mensagemRetorno, normalizarTelefone,
  orcamentoVencido, paraCSV, pode, proximoId, rankingProcedimentos, retornosPendentes, saldoOrcamento, situacaoPagamento,
  somarDias, telefoneDuplicado, telefoneValido, totalOrcamento, validarPaciente, valorPago,
} from "../src/logica.js";

const PROC = [
  { id: 1, nome: "Consulta de avaliação", preco: 150, retornoDias: 0 },
  { id: 2, nome: "Limpeza de pele", preco: 180, retornoDias: 30 },
  { id: 4, nome: "Toxina botulínica", preco: 1200, retornoDias: 15 },
];

function base() {
  return {
    clinica: "Clínica Modelo",
    procedimentos: PROC,
    pacientes: [
      { id: 1, nome: "Ana Souza", telefone: "98991234567", origem: "Instagram", criadoEm: "2026-11-02" },
      { id: 2, nome: "Bruno Lima", telefone: "98988887777", origem: "Indicação", criadoEm: "2026-12-01" },
    ],
    orcamentos: [
      { id: 1, pacienteId: 1, data: "2026-11-02", itens: [{ procedimentoId: 4, preco: 1200, quantidade: 1 }, { procedimentoId: 2, preco: 180, quantidade: 2 }], desconto: 60, status: "APROVADO", validadeDias: 15 },
      { id: 2, pacienteId: 2, data: "2026-12-01", itens: [{ procedimentoId: 2, preco: 180, quantidade: 1 }], desconto: 0, status: "RECUSADO", validadeDias: 15 },
      { id: 3, pacienteId: 2, data: "2026-12-20", itens: [{ procedimentoId: 1, preco: 150, quantidade: 1 }], desconto: 0, status: "ABERTO", validadeDias: 15 },
    ],
    atendimentos: [
      { id: 1, orcamentoId: 1, pacienteId: 1, procedimentoId: 4, data: "2026-11-05", hora: "09:30", status: "REALIZADO" },
      { id: 2, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-11-10", hora: "10:30", status: "FALTOU" },
      { id: 3, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-11-20", hora: "10:30", status: "REALIZADO" },
    ],
    pagamentos: [
      { id: 1, orcamentoId: 1, data: "2026-11-05", valor: 1000, forma: "Pix" },
      { id: 2, orcamentoId: 1, data: "2026-12-05", valor: 200, forma: "Pix" },
    ],
    contatos: {},
  };
}

test("perfis de acesso", () => {
  assert.ok(pode("GESTOR", "painel"));
  assert.ok(!pode("SECRETARIA", "painel"));
  assert.ok(!pode("SECRETARIA", "procedimentos"));
  assert.ok(pode("SECRETARIA", "retornos"));
  assert.ok(pode("GESTOR", "fidelizacao") && !pode("SECRETARIA", "fidelizacao"));
  assert.ok(!pode("VISITANTE", "agenda"));
});

test("datas", () => {
  assert.equal(formatarData("2026-12-26"), "26/12/2026");
  assert.equal(somarDias("2026-12-26", 10), "2027-01-05");
  assert.equal(diferencaDias("2026-02-27", "2026-03-01"), 2);
});

test("telefone e link do WhatsApp", () => {
  assert.equal(normalizarTelefone("(98) 99123-4567"), "98991234567");
  assert.equal(normalizarTelefone("+55 98 99123-4567"), "98991234567");
  assert.equal(normalizarTelefone("098991234567"), "98991234567");
  assert.ok(telefoneValido("(98) 99123-4567"));
  assert.ok(telefoneValido("(98) 3233-4455"));        // Fixo com 10 dígitos
  assert.ok(!telefoneValido("(98) 89123-4567"));      // Celular precisa começar com 9
  assert.ok(!telefoneValido("9912345"));
  assert.equal(formatarTelefone("98991234567"), "(98) 99123-4567");
  assert.equal(linkWhatsApp("(98) 99123-4567", "Olá, Ana!\nTudo bem?"), "https://wa.me/5598991234567?text=Ol%C3%A1%2C%20Ana!%0ATudo%20bem%3F");
});

test("validação de paciente", () => {
  assert.deepEqual(validarPaciente({ nome: "Ana Souza", telefone: "98991234567" }), []);
  assert.equal(validarPaciente({ nome: "Ana", telefone: "123" }).length, 2);
  const dados = base();
  assert.ok(telefoneDuplicado(dados.pacientes, "(98) 99123-4567"));
  assert.ok(!telefoneDuplicado(dados.pacientes, "(98) 99123-4567", 1));   // O próprio paciente na edição
});

test("orçamento, pagamento e saldo", () => {
  const d = base();
  const o = d.orcamentos[0];
  assert.equal(totalOrcamento(o), 1500);              // 1200 + 2 x 180 - 60
  assert.equal(valorPago(1, d.pagamentos), 1200);
  assert.equal(saldoOrcamento(o, d.pagamentos), 300);
  assert.equal(situacaoPagamento(o, d.pagamentos), "Parcial");
  assert.equal(situacaoPagamento(d.orcamentos[1], d.pagamentos), "-");
  d.pagamentos.push({ id: 3, orcamentoId: 1, data: "2026-12-10", valor: 300, forma: "Pix" });
  assert.equal(situacaoPagamento(o, d.pagamentos), "Pago");
  assert.equal(saldoOrcamento(o, d.pagamentos), 0);
  assert.equal(totalOrcamento({ itens: [{ preco: 100, quantidade: 1 }], desconto: 500 }), 0);   // Nunca negativo
  assert.ok(orcamentoVencido(d.orcamentos[2], "2027-01-10"));
  assert.ok(!orcamentoVencido(d.orcamentos[2], "2026-12-30"));
  assert.equal(proximoId(d.orcamentos), 4);
});

test("mensagens do WhatsApp", () => {
  const d = base();
  const texto = mensagemOrcamento(d.clinica, d.pacientes[0], d.orcamentos[0], d.procedimentos);
  assert.equal(texto, [
    "Olá, Ana!", "", "Segue o seu orçamento da *Clínica Modelo*:", "",
    "Toxina botulínica: R$ 1.200,00", "Limpeza de pele (2x): R$ 360,00", "",
    "Desconto: R$ 60,00", "*Total: R$ 1.500,00*", "",
    "Válido até 17/11/2026.", "Qualquer dúvida, é só responder esta mensagem.",
  ].join("\n"));
  assert.ok(!/^[-*•] /m.test(texto));   // Nenhuma linha vira lista recuada no WhatsApp
  assert.ok(mensagemRetorno(d.clinica, d.pacientes[0], PROC[1]).includes("seu retorno (limpeza de pele)"));
  assert.ok(mensagemLembrete(d.clinica, d.pacientes[0], d.atendimentos[0], PROC[2]).includes("*05/11/2026 às 09:30*"));
  assert.ok(mensagemCobranca(d.clinica, d.pacientes[0], 300).includes("R$\u00a0300,00"));
});

test("retornos pendentes", () => {
  const d = base();
  // Toxina em 05/11 com retorno de 15 dias (20/11); a limpeza de 20/11 conta como volta
  // Limpeza em 20/11 com retorno de 30 dias (20/12): sem volta, atrasada em 26/12
  let r = retornosPendentes(d, "2026-12-26");
  assert.equal(r.length, 1);
  assert.equal(r[0].procedimento.nome, "Limpeza de pele");
  assert.equal(r[0].previsto, "2026-12-20");
  assert.equal(r[0].diasAtraso, 6);
  assert.equal(r[0].contatadoEm, null);
  // Faltar no retorno não conta como volta
  d.atendimentos.push({ id: 4, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-12-21", hora: "09:00", status: "FALTOU" });
  assert.equal(retornosPendentes(d, "2026-12-26").length, 1);
  // Agendar o retorno resolve a pendência
  d.atendimentos.push({ id: 5, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-12-29", hora: "09:00", status: "AGENDADO" });
  assert.equal(retornosPendentes(d, "2026-12-26").length, 0);
  // Retorno que ainda está longe não aparece
  assert.equal(retornosPendentes(base(), "2026-12-01").length, 0);
  // Contato registrado
  const e = base();
  e.contatos[3] = "2026-12-24";
  assert.equal(retornosPendentes(e, "2026-12-26")[0].contatadoEm, "2026-12-24");
});

test("indicadores do período", () => {
  const d = base();
  const ind = indicadores(d, "2026-11-01", "2026-12-31", "2026-12-26");
  assert.equal(ind.faturamento, 1200);
  assert.equal(ind.ticketMedio, 1200);       // Um paciente pagante
  assert.equal(ind.orcamentos, 3);
  assert.equal(ind.aprovados, 1);
  assert.equal(ind.conversao, 50);           // 1 aprovado entre 2 decididos (o aberto não conta)
  assert.equal(ind.valorAprovado, 1500);
  assert.equal(ind.aReceber, 300);
  assert.equal(ind.novosPacientes, 2);
  assert.equal(ind.realizados, 2);
  assert.equal(ind.faltas, 1);
  assert.equal(ind.taxaFaltas, 33.3);
  const dez = indicadores(d, "2026-12-01", "2026-12-31", "2026-12-26");
  assert.equal(dez.faturamento, 200);
  assert.equal(dez.conversao, 0);
});

test("faturamento mensal, ranking e origem", () => {
  const d = base();
  const meses = faturamentoPorMes(d.pagamentos, "2026-12-26", 3);
  assert.deepEqual(meses, [{ mes: "2026-10", total: 0 }, { mes: "2026-11", total: 1000 }, { mes: "2026-12", total: 200 }]);
  const ranking = rankingProcedimentos(d, "2026-11-01", "2026-12-31");
  assert.deepEqual(ranking[0], { procedimento: "Toxina botulínica", quantidade: 1, receita: 1200 });
  assert.equal(ranking[1].quantidade, 1);    // A falta não conta
  const origens = conversaoPorOrigem(d, "2026-11-01", "2026-12-31");
  assert.equal(origens.find((o) => o.origem === "Indicação").emitidos, 2);
  assert.equal(origens.find((o) => o.origem === "Indicação").conversao, 0);
  assert.equal(origens.find((o) => o.origem === "Instagram").conversao, 100);
  const frases = diagnostico(indicadores(d, "2026-11-01", "2026-12-31", "2026-12-26"), ranking, origens, retornosPendentes(d, "2026-12-26"));
  assert.ok(frases.some((f) => f.includes("50% dos orçamentos")));
  assert.ok(frases.some((f) => f.includes("33,3%")));
  assert.ok(frases.some((f) => f.includes("Toxina botulínica")));
  assert.ok(frases.some((f) => f.includes("retorno atrasado")));
  assert.ok(frases.some((f) => f.includes("taxa de faltas")));
});

test("exportação em CSV", () => {
  const csv = paraCSV([{ nome: "Ana; Souza", valor: 10 }], [{ titulo: "Nome", valor: (l) => l.nome }, { titulo: "Valor", valor: (l) => l.valor }]);
  assert.equal(csv, 'Nome;Valor\n"Ana; Souza";10');
});

test("dados de demonstração coerentes", () => {
  const hoje = "2026-12-26";
  const d = gerarDemonstracao(hoje);
  assert.ok(d.pacientes.length >= 64);
  assert.ok(d.atendimentos.filter((a) => a.status === "AGENDADO" && a.data <= somarDias(hoje, 7)).length >= 8);
  assert.ok(d.pacientes.every((p) => validarPaciente(p).length === 0));
  assert.ok(d.pagamentos.every((p) => p.data <= hoje));
  assert.ok(d.atendimentos.every((a) => a.status === "AGENDADO" ? a.data > hoje : a.data <= hoje));
  for (const o of d.orcamentos) assert.ok(valorPago(o.id, d.pagamentos) <= totalOrcamento(o) + 0.01);
  const ind = indicadores(d, somarDias(hoje, -29), hoje, hoje);
  assert.ok(ind.faturamento > 0);
  const tudo = indicadores(d, somarDias(hoje, -180), hoje, hoje);
  assert.ok(tudo.conversao > 40 && tudo.conversao < 90);
  assert.ok(retornosPendentes(d, hoje).length > 0);
  assert.deepEqual(gerarDemonstracao(hoje), d);   // Reprodutível
});

test("histórico de retornos", () => {
  const d = base();
  // Toxina (05/11, retorno em 20/11): a limpeza de 20/11 conta como comparecimento
  // Limpeza (20/11, retorno em 20/12): sem novo atendimento, não voltou
  let h = historicoRetornos(d, "2026-11-01", "2026-12-31", "2026-12-26");
  assert.deepEqual([h.previstos, h.compareceram, h.faltaram, h.agendados, h.naoVoltaram], [2, 1, 0, 0, 1]);
  assert.equal(h.taxaRetorno, 50);
  d.atendimentos.push({ id: 4, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-12-21", hora: "09:00", status: "FALTOU" });
  h = historicoRetornos(d, "2026-11-01", "2026-12-31", "2026-12-26");
  assert.equal(h.faltaram, 1);
  d.atendimentos.push({ id: 5, orcamentoId: 1, pacienteId: 1, procedimentoId: 2, data: "2026-12-29", hora: "09:00", status: "AGENDADO" });
  h = historicoRetornos(d, "2026-11-01", "2026-12-31", "2026-12-26");
  assert.equal(h.agendados, 1);
  assert.equal(h.taxaRetorno, 100);   // Agendados ainda não entram na taxa
  // Retornos previstos depois de hoje não entram
  assert.equal(historicoRetornos(base(), "2026-11-01", "2026-12-31", "2026-12-10").previstos, 1);
});

test("comparecimento por mês", () => {
  const meses = comparecimentoPorMes(base().atendimentos, "2026-12-26", 2);
  assert.deepEqual(meses[0], { mes: "2026-11", realizados: 2, faltas: 1, taxaFaltas: 33.3 });
  assert.deepEqual(meses[1], { mes: "2026-12", realizados: 0, faltas: 0, taxaFaltas: 0 });
});

test("perfil e fidelização dos pacientes", () => {
  const d = base();
  let perfis = perfilPacientes(d, "2026-12-26");
  const ana = perfis.find((p) => p.paciente.id === 1);
  assert.deepEqual([ana.visitas, ana.faltas, ana.tratamentos, ana.totalPago, ana.ultimaVisita, ana.segmento], [2, 1, 1, 1200, "2026-11-20", "ATIVO"]);
  assert.equal(perfis.find((p) => p.paciente.id === 2).segmento, "SEM_ATENDIMENTO");
  assert.equal(perfilPacientes(d, "2027-03-30").find((p) => p.paciente.id === 1).segmento, "INATIVO");
  // Segundo tratamento aprovado: paciente fidelizado
  d.orcamentos.push({ id: 4, pacienteId: 1, data: "2026-12-10", itens: [{ procedimentoId: 4, preco: 1200, quantidade: 1 }], desconto: 0, status: "APROVADO", validadeDias: 15 });
  perfis = perfilPacientes(d, "2026-12-26");
  assert.equal(perfis.find((p) => p.paciente.id === 1).segmento, "FIDELIZADO");
  // Consulta de avaliação aprovada não conta como tratamento
  d.procedimentos = [...d.procedimentos, { id: 9, nome: "Consulta de avaliação", preco: 150, retornoDias: 0 }];
  const r = resumoFidelizacao(perfis);
  assert.equal(r.contagem.FIDELIZADO, 1);
  assert.equal(r.taxaFidelizacao, 100);
  assert.equal(r.participacaoReceita, 100);
  assert.ok(mensagemReativacao(d.clinica, d.pacientes[0]).includes("Faz um tempo que você não vem"));
});

test("demonstração tem clientes fidelizados, inativos e faltas em retornos", () => {
  const hoje = "2026-12-26";
  const d = gerarDemonstracao(hoje);
  const r = resumoFidelizacao(perfilPacientes(d, hoje));
  assert.ok(r.contagem.FIDELIZADO >= 3 && r.contagem.INATIVO >= 3);
  assert.ok(r.ticketFieis > r.ticketDemais);
  const h = historicoRetornos(d, somarDias(hoje, -179), hoje, hoje);
  assert.ok(h.compareceram > 0 && h.naoVoltaram > 0);
});
