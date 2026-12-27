// Testes de usuários e senhas:  node --test testes/usuarios.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { PERFIS } from "../src/logica.js";
import {
  ACESSOS_DEMONSTRACAO, USUARIOS_DEMONSTRACAO, autenticar, criarUsuario, hashSenha, podeDesativar, problemaNaSenha, registrarAcao,
  segundosBloqueado, trocarSenha, validarUsuario,
} from "../src/usuarios.js";

test("senha nunca fica em texto e o mesmo texto com sal diferente gera hash diferente", async () => {
  const usuarios = [];
  const u = await criarUsuario({ nome: "Carla Dias", email: " Carla@Clinica.com ", perfil: "SECRETARIA", senha: "consulta2026" }, usuarios);
  assert.equal(u.email, "carla@clinica.com");
  assert.ok(!JSON.stringify(u).includes("consulta2026"));
  assert.equal(u.senhaHash.length, 64);
  assert.notEqual(await hashSenha("consulta2026", "a"), await hashSenha("consulta2026", "b"));
});

test("login confere e-mail e senha e recusa usuário desativado", async () => {
  const usuarios = USUARIOS_DEMONSTRACAO.map((u) => ({ ...u }));
  for (const a of ACESSOS_DEMONSTRACAO) assert.equal((await autenticar(usuarios, a.email.toUpperCase(), a.senha))?.perfil, a.perfil);
  assert.equal(await autenticar(usuarios, "gestora@clinicamodelo.com", "errada123"), null);
  assert.equal(await autenticar(usuarios, "ninguem@clinicamodelo.com", "gestora2026"), null);
  usuarios[1].ativo = false;
  assert.equal(await autenticar(usuarios, "secretaria@clinicamodelo.com", "secretaria2026"), null);
});

test("troca de senha", async () => {
  const usuarios = USUARIOS_DEMONSTRACAO.map((u) => ({ ...u }));
  await trocarSenha(usuarios[1], "novasenha99");
  assert.equal(await autenticar(usuarios, "secretaria@clinicamodelo.com", "secretaria2026"), null);
  assert.ok(await autenticar(usuarios, "secretaria@clinicamodelo.com", "novasenha99"));
});

test("validação do cadastro e da senha", () => {
  const usuarios = USUARIOS_DEMONSTRACAO;
  assert.deepEqual(validarUsuario({ nome: "Rita Alves", email: "rita@x.com", perfil: "SECRETARIA", senha: "abc12345" }, usuarios, PERFIS), []);
  assert.ok(validarUsuario({ nome: "Rita", email: "gestora@clinicamodelo.com", perfil: "X", senha: "123" }, usuarios, PERFIS).length === 4);
  assert.deepEqual(validarUsuario({ id: 2, nome: "Juliana Mendes", email: "secretaria@clinicamodelo.com", perfil: "SECRETARIA", senha: "" }, usuarios, PERFIS), []);
  assert.equal(problemaNaSenha("abcdefgh"), "Use letras e números na senha.");
  assert.equal(problemaNaSenha("a1"), "A senha precisa ter pelo menos 8 caracteres.");
});

test("bloqueio depois de várias senhas erradas", () => {
  assert.equal(segundosBloqueado(4, 1000, 2000), 0);
  assert.equal(segundosBloqueado(5, 0, 10000), 50);
  assert.equal(segundosBloqueado(5, 0, 61000), 0);
});

test("a clínica não fica sem gestora e ninguém desativa a si mesmo", () => {
  const usuarios = USUARIOS_DEMONSTRACAO.map((u) => ({ ...u }));
  assert.ok(podeDesativar(usuarios[0], usuarios, 2).includes("pelo menos uma gestora"));
  assert.ok(podeDesativar(usuarios[1], usuarios, 2).includes("próprio"));
  assert.equal(podeDesativar(usuarios[1], usuarios, 1), "");
});

test("histórico guarda quem fez o quê", () => {
  const dados = {};
  for (let i = 0; i < 505; i++) registrarAcao(dados, 1, `ação ${i}`, "2026-12-26T10:00");
  assert.equal(dados.historico.length, 500);
  assert.equal(dados.historico.at(-1).acao, "ação 504");
  assert.equal(dados.historico.at(-1).id, 505);
});
