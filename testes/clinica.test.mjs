// Testes do cadastro da clínica e dos convites:  node --test testes/clinica.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { PERFIS } from "../src/logica.js";
import { autenticar } from "../src/usuarios.js";
import {
  aceitarConvite, conferirConvite, criarClinicaVazia, criarConvite, gerarCodigo, iniciais, normalizarCodigo, situacaoConvite, validarClinica,
} from "../src/clinica.js";

const HOJE = "2026-12-27";
const gestora = { nome: "Fernanda Lima", email: "fernanda@clinicabela.com", senha: "bela2026x", confirmacao: "bela2026x" };

test("validação da conta da clínica", () => {
  assert.deepEqual(validarClinica("Clínica Bela", gestora, [], PERFIS), []);
  assert.ok(validarClinica("Clínica Bela", gestora, ["fernanda@clinicabela.com"], PERFIS).join().includes("já está cadastrado"));
  assert.ok(validarClinica("Cl", { ...gestora, confirmacao: "outra123" }, [], PERFIS).length === 2);
});

test("clínica nova começa vazia, com a gestora e os procedimentos de partida", async () => {
  const d = await criarClinicaVazia(" Clínica Bela ", gestora, HOJE);
  assert.equal(d.clinica, "Clínica Bela");
  assert.equal(d.usuarios.length, 1);
  assert.equal(d.usuarios[0].perfil, "GESTOR");
  assert.ok(await autenticar(d.usuarios, "fernanda@clinicabela.com", "bela2026x"));
  assert.deepEqual([d.pacientes.length, d.produtos.length, d.atendimentos.length], [0, 0, 0]);
  assert.ok(d.procedimentos.length > 0 && d.procedimentos.every((p) => Array.isArray(p.materiais)));
});

test("código do convite", () => {
  const c = gerarCodigo();
  assert.match(c, /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
  assert.equal(normalizarCodigo(" 7kqm4txa "), "7KQM-4TXA");
  assert.equal(iniciais("Clínica Bela Vista"), "CB");
  assert.equal(iniciais("Espaço da Pele"), "EP");
});

test("convite: uso único, validade e cancelamento", async () => {
  const d = await criarClinicaVazia("Clínica Bela", gestora, HOJE);
  const c = criarConvite(d, "SECRETARIA", 1, HOJE);
  assert.equal(situacaoConvite(c, HOJE), "VALIDO");
  assert.equal(situacaoConvite(c, "2027-01-04"), "EXPIRADO");
  assert.ok(conferirConvite(d, "XXXX-YYYY", HOJE).erro);
  const pessoa = { nome: "Juliana Reis", email: "juliana@clinicabela.com", senha: "recepcao26", confirmacao: "recepcao26" };
  const r = await aceitarConvite(d, c.codigo.toLowerCase().replace("-", ""), pessoa, HOJE, ["fernanda@clinicabela.com"], PERFIS);
  assert.deepEqual(r.erros, []);
  assert.equal(r.usuario.perfil, "SECRETARIA");
  assert.equal(c.usadoPor, r.usuario.id);
  assert.ok(await autenticar(d.usuarios, "juliana@clinicabela.com", "recepcao26"));
  const outra = await aceitarConvite(d, c.codigo, { ...pessoa, email: "x@y.com" }, HOJE, [], PERFIS);
  assert.deepEqual(outra.erros, ["Este convite já foi usado."]);
  const c2 = criarConvite(d, "SECRETARIA", 1, HOJE);
  c2.cancelado = true;
  assert.equal(conferirConvite(d, c2.codigo, HOJE).erro, "Este convite foi cancelado.");
  const c3 = criarConvite(d, "SECRETARIA", 1, HOJE);
  const repetido = await aceitarConvite(d, c3.codigo, { ...pessoa, nome: "Outra Pessoa" }, HOJE, ["juliana@clinicabela.com"], PERFIS);
  assert.ok(repetido.erros.length >= 1);
  assert.equal(c3.usadoPor, null);
});
