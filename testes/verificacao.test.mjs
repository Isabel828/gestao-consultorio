// Testes da verificação "não sou um robô":  node --test testes/verificacao.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { ALFABETO_VERIFICACAO, conferirResposta, gerarDesafio, precisaVerificacaoNoLogin } from "../src/verificacao.js";

test("desafio usa só caracteres que não se confundem", () => {
  for (let i = 0; i < 200; i++) {
    const d = gerarDesafio();
    assert.equal(d.length, 5);
    assert.ok([...d].every((c) => ALFABETO_VERIFICACAO.includes(c)));
  }
  assert.ok(!/[015OISLZ2]/.test(ALFABETO_VERIFICACAO));
});

test("conferência ignora maiúsculas e espaços, mas não aceita resposta errada ou vazia", () => {
  assert.equal(conferirResposta("K7QMX", " k7q mx "), true);
  assert.equal(conferirResposta("K7QMX", "K7QM"), false);
  assert.equal(conferirResposta("K7QMX", ""), false);
  assert.equal(conferirResposta("", ""), false);
});

test("login pede verificação a partir da segunda senha errada", () => {
  assert.equal(precisaVerificacaoNoLogin(0), false);
  assert.equal(precisaVerificacaoNoLogin(1), false);
  assert.equal(precisaVerificacaoNoLogin(2), true);
});
