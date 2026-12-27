## Gestão do Consultório

**Sistema web de gestão para consultórios e clínicas: pacientes, orçamentos, agenda, pagamentos, retornos e indicadores, com mensagens pelo WhatsApp**

`JavaScript (módulos ES)` · `HTML e CSS` · `SVG` · `node:test` · `GitHub Pages`

[Demonstração online](https://isabel828.github.io/gestao-consultorio/) · [Funcionalidades](#funcionalidades) · [Regras de negócio](#regras-de-negócio) · [Testes](#testes-automatizados)

<img src="docs/painel.png" alt="Painel da gestora com faturamento, conversão, valores a receber e diagnóstico" width="820">

*Painel da gestora com seis meses de dados simulados de uma clínica fictícia.*

Sistema para substituir planilhas soltas na rotina de um consultório. A secretária cadastra pacientes, monta orçamentos, agenda sessões, registra pagamentos e acompanha quem precisa voltar. Orçamentos, lembretes de consulta, avisos de retorno e cobranças saem prontos para o WhatsApp do paciente. A gestora acompanha o faturamento, a conversão de orçamentos, os valores a receber, os procedimentos que mais geram receita, o comparecimento aos retornos e os clientes fidelizados.

**Projeto autoral · Isabel Conceição Sousa**

> Projeto de portfólio inspirado em uma demanda comum de consultórios publicada em plataformas de freelancers. A clínica, os pacientes e os números são fictícios.

### Sumário

- [Descrição do problema](#descrição-do-problema)
- [Como o projeto resolve](#como-o-projeto-resolve)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Instalação e execução](#instalação-e-execução)
- [Funcionalidades](#funcionalidades)
- [Modelo de dados](#modelo-de-dados)
- [Regras de negócio](#regras-de-negócio)
- [Mensagens pelo WhatsApp](#mensagens-pelo-whatsapp)
- [Teste real do envio](#teste-real-do-envio)
- [Decisões de projeto](#decisões-de-projeto)
- [Testes automatizados](#testes-automatizados)
- [Limitações e próximos passos](#limitações-e-próximos-passos)
- [Segurança e privacidade](#segurança-e-privacidade)

### Descrição do problema

Muitos consultórios controlam pacientes, orçamentos, agenda e pagamentos em planilhas separadas. O mesmo dado é digitado várias vezes, a secretária perde tempo procurando informações e a gestão não tem indicadores confiáveis: não sabe quantos orçamentos viram tratamento, quanto ainda falta receber nem quais pacientes deveriam ter voltado para o retorno.

### Como o projeto resolve

| Problema | Solução |
|---|---|
| Dados espalhados em várias planilhas | Paciente, orçamento, sessões e pagamentos ligados no mesmo cadastro |
| Digitação repetida | O orçamento aprovado gera as sessões da agenda e o controle de pagamento |
| Pacientes que não voltam para o retorno | Lista de retornos atrasados ou próximos, com mensagem pronta e registro de contato, e histórico de quantos compareceram, faltaram ou não voltaram |
| Não saber quem são os clientes fiéis | Classificação em fidelizado, ativo e inativo, com convite pelo WhatsApp para quem não volta há mais de 90 dias |
| Faltas nas consultas | Lembrete de horário pelo WhatsApp e taxa de faltas no painel |
| Não saber quanto falta receber | Situação de cada orçamento (pago, parcial, pendente) e lista de saldos com mensagem de cobrança |
| Sem indicadores para decidir | Painel com faturamento, ticket médio, conversão por origem do paciente e receita por procedimento |
| Acesso igual para todos | Perfis: a secretária não vê o painel financeiro nem altera preços |

### Tecnologias

| Camada | Tecnologia | Uso |
|---|---|---|
| Interface | HTML, CSS e JavaScript (módulos ES) | Telas, formulários e navegação, sem bibliotecas externas |
| Gráficos | SVG gerado pelo próprio código | Faturamento mensal |
| Dados | `localStorage` do navegador | Persistência local, backup e importação em JSON |
| Mensagens | Links `wa.me` | Abrem o WhatsApp com a mensagem pronta |
| Qualidade | `node:test` e GitHub Actions | Testes das regras a cada envio |
| Publicação | GitHub Pages | Demonstração online |

### Arquitetura

<img src="docs/arquitetura.png" alt="Arquitetura do sistema" width="820">

### Estrutura de pastas

```
gestao-consultorio/
├── index.html                 # Tela de entrada e estrutura da aplicação
├── src/
│   ├── app.js                 # Telas, formulários, navegação e armazenamento
│   ├── logica.js              # Regras de negócio, indicadores, mensagens e dados de demonstração
│   └── estilo.css
├── testes/logica.test.mjs     # Testes das regras
├── docs/                      # Imagens do README
├── .github/workflows/ci.yml   # Integração contínua
└── package.json
```

### Instalação e execução

Não há dependências para instalar.

```
git clone https://github.com/Isabel828/gestao-consultorio.git
cd gestao-consultorio
python -m http.server 8000 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8000` e entre como secretária ou gestora. Os testes rodam com Node.js 20 ou superior:

```
node --test testes/logica.test.mjs
```

### Funcionalidades

| Área | Secretária | Gestora | O que faz |
|---|:---:|:---:|---|
| Painel | | ✓ | Faturamento, ticket médio, conversão, a receber, novos pacientes, faltas, gráficos e diagnóstico em texto |
| Agenda | ✓ | ✓ | Atendimentos dos próximos 7 dias, lembrete pelo WhatsApp e registro de realizado ou falta |
| Pacientes | ✓ | ✓ | Cadastro com validação de celular e de duplicidade, busca e ficha com situação, orçamentos, atendimentos, faltas e pagamentos |
| Orçamentos | ✓ | ✓ | Vários procedimentos, quantidade, desconto e validade; aprovação, recusa e envio pelo WhatsApp |
| Financeiro | ✓ | ✓ | Pagamentos por forma, saldos a receber, cobrança pelo WhatsApp e exportação em CSV |
| Retornos | ✓ | ✓ | Histórico de retornos (compareceram, faltaram, não voltaram, taxa de retorno) e lista de pacientes a contatar |
| Fidelização | | ✓ | Fidelizados, ativos e inativos, receita e gasto médio dos fidelizados, comparecimento por mês e convite para inativos |
| Procedimentos | | ✓ | Preço e prazo de retorno de cada procedimento |

<table>
  <tr>
    <td><img src="docs/agenda.png" alt="Agenda da semana com lembretes pelo WhatsApp" width="400"></td>
    <td><img src="docs/orcamento_whatsapp.png" alt="Mensagem de orçamento pronta para o WhatsApp" width="400"></td>
  </tr>
  <tr>
    <td align="center">Agenda com lembrete de horário</td>
    <td align="center">Orçamento pronto para o WhatsApp</td>
  </tr>
</table>

<img src="docs/retornos.png" alt="Histórico de retornos e lista de pacientes a contatar" width="820">

*Retornos: quantos compareceram, faltaram ou não voltaram, e quem precisa ser contatado.*

<img src="docs/fidelizacao.png" alt="Fidelização: clientes fidelizados, ativos e inativos e comparecimento por mês" width="820">

*Fidelização: clientes fidelizados, ativos e inativos, comparecimento por mês e convite para quem não volta.*

### Modelo de dados

| Entidade | Campos principais | Relação |
|---|---|---|
| Paciente | nome, telefone, nascimento, origem, observações, data de cadastro | Tem orçamentos e atendimentos |
| Procedimento | nome, preço, retorno em dias | Usado nos itens do orçamento |
| Orçamento | paciente, data, itens (procedimento, quantidade, preço), desconto, validade, situação | Gera atendimentos e recebe pagamentos |
| Atendimento | orçamento, paciente, procedimento, data, hora, situação | Agendado, realizado ou falta |
| Pagamento | orçamento, data, valor, forma | Vários por orçamento (parcelas) |
| Contato | atendimento, data | Registro do aviso de retorno |

### Regras de negócio

| Regra | Implementação |
|---|---|
| Total do orçamento | Soma de preço × quantidade menos o desconto, nunca negativo |
| Situação do pagamento | Pago, parcial ou pendente conforme a soma dos pagamentos; o sistema não aceita pagamento acima do saldo |
| Conversão | Aprovados ÷ orçamentos já decididos (aprovados + recusados); orçamentos em aberto não entram |
| Orçamento vencido | Em aberto depois do prazo de validade (15 dias por padrão) |
| Ticket médio | Faturamento do período ÷ pacientes que pagaram no período |
| Taxa de faltas | Faltas ÷ (realizados + faltas) no período |
| Retorno pendente | Procedimento realizado com prazo de retorno, sem novo atendimento (agendado ou realizado) a partir de 7 dias antes da data prevista; falta não conta como volta |
| Celular | 10 ou 11 dígitos com DDD; celular com 11 dígitos começa com 9; aceita +55 e zero na frente |
| Paciente duplicado | Não permite dois cadastros com o mesmo telefone |
| Agendamento | Só a partir de orçamento aprovado e sem conflito de horário |
| Histórico de retornos | Cada retorno vencido termina como compareceu (novo atendimento realizado), faltou (agendou e não veio), agendado ou não voltou |
| Taxa de retorno | Compareceram ÷ retornos vencidos, sem contar os que já estão agendados |
| Fidelizado | Aprovou dois ou mais tratamentos; consultas de avaliação e de retorno não contam |
| Ativo e inativo | Ativo: atendimento realizado nos últimos 90 dias; inativo: já foi atendido, mas não volta há mais de 90 dias |

### Mensagens pelo WhatsApp

O sistema mostra a mensagem para a secretária conferir, com as opções de copiar o texto ou abrir o WhatsApp com ele pronto (`https://wa.me/55DDDNUMERO?text=...`). As mensagens usam a formatação do WhatsApp (`*negrito*` e linhas em branco entre os blocos) e evitam linhas começando com "-", que o aplicativo transforma em lista recuada. Pacientes da demonstração têm telefones fictícios: para eles a mensagem só é exibida na tela. Para testar o envio, cadastre um paciente com o seu próprio número.

| Mensagem | Exemplo |
|---|---|
| Orçamento | "Olá, Larissa! Segue o seu orçamento da *Clínica Modelo*: Microagulhamento: R$ 450,00 · Peeling químico: R$ 350,00 · *Total: R$ 800,00* · Válido até 01/01/2027." |
| Lembrete | "Lembrete da Clínica Modelo: seu horário de peeling químico é em 28/12/2026 às 14:00. Por favor, confirme sua presença." |
| Retorno | "Está na hora do seu retorno (preenchimento labial). Quer que a gente agende um horário para você?" |
| Cobrança | "Consta um saldo em aberto de R$ 400,00 referente ao seu tratamento. Se preferir, podemos enviar a chave Pix." |
| Convite (inativos) | "Faz um tempo que você não vem nos visitar. Que tal agendar uma avaliação para acompanharmos os resultados do seu tratamento?" |

As mensagens de orçamento e de lembrete foram enviadas de verdade (veja a seção seguinte). As de retorno, cobrança e convite aparecem abaixo no layout do WhatsApp, montadas com o texto exato que o sistema gera e com pacientes fictícios; essas três não foram enviadas.

<table>
  <tr>
    <td><img src="docs/whatsapp_retorno.png" alt="Simulação da mensagem de retorno no layout do WhatsApp" width="270"></td>
    <td><img src="docs/whatsapp_cobranca.png" alt="Simulação da mensagem de cobrança no layout do WhatsApp" width="270"></td>
    <td><img src="docs/whatsapp_convite.png" alt="Simulação do convite para paciente inativo no layout do WhatsApp" width="270"></td>
  </tr>
  <tr>
    <td align="center">Retorno (simulação)</td>
    <td align="center">Cobrança (simulação)</td>
    <td align="center">Convite para inativos (simulação)</td>
  </tr>
</table>

### Teste real do envio

Paciente cadastrado com um número de celular real, orçamento com três procedimentos criado no sistema e enviado pelo botão "Salvar e enviar no WhatsApp", e lembrete de consulta enviado pela agenda. As mensagens chegaram ao celular na formatação prevista, com negrito no nome da clínica, no total e na data do horário.

<table>
  <tr>
    <td><img src="docs/orcamento_whatsapp.png" alt="Mensagem de orçamento exibida no sistema antes do envio" width="400"></td>
    <td><img src="docs/whatsapp_recebido.png" alt="Mensagem de orçamento recebida no WhatsApp do celular" width="400"></td>
  </tr>
  <tr>
    <td align="center">Mensagem conferida no sistema</td>
    <td align="center">Mensagem recebida no WhatsApp</td>
  </tr>
</table>

<img src="docs/whatsapp_lembrete.png" alt="Lembrete de consulta recebido no WhatsApp" width="560">

*Lembrete de consulta recebido no WhatsApp.*

**Problema encontrado no teste:** na primeira versão, os itens começavam com "-", e o WhatsApp os transformou em lista recuada, deixando a mensagem desalinhada. Os itens passaram a ser linhas simples, com linhas em branco entre os blocos e negrito no nome da clínica e no total; um teste garante que nenhuma linha comece com "-", "*" ou "•".

### Decisões de projeto

| Decisão | Motivo |
|---|---|
| Visual sóbrio com menu lateral | Telas parecidas com as de sistemas que clínicas já usam: menu agrupado por função (atendimento e gestão), uma cor principal, números alinhados e o indicador mais importante em destaque |
| Aplicação estática, sem servidor | Demonstração gratuita no GitHub Pages, que qualquer pessoa pode abrir |
| Regras em `logica.js`, separadas da interface | Testáveis com `node:test` e reaproveitáveis com um backend no futuro |
| Link `wa.me` em vez de API | Funciona sem conta empresarial e sem custo; a secretária revisa antes de enviar |
| Mensagens só na tela para dados fictícios | Evita abrir conversa com números reais por acaso |
| Conversão só com orçamentos decididos | Orçamentos ainda em aberto não puxam o indicador para baixo |
| Horas com o fuso de Brasília/Fortaleza | Datas de pagamento e agenda corretas mesmo perto da meia-noite |
| Backup e importação em JSON | Permite levar os dados para outro computador |
| Dados de demonstração reprodutíveis | Mesma semente, mesmos números: facilita testes e prints |

### Testes automatizados

| Conjunto | Comando | Resultado |
|---|---|---|
| Regras de negócio | `node --test testes/logica.test.mjs` | 15 testes, 15 aprovados |

Os testes verificam os perfis de acesso, as datas, a normalização e validação de telefones, o link do WhatsApp, a validação e a duplicidade de pacientes, o total do orçamento com desconto, a situação do pagamento, o vencimento de orçamentos, os textos das mensagens, os retornos pendentes (falta não conta como volta, agendamento resolve a pendência, contato registrado), os indicadores do período, o faturamento mensal, o ranking de procedimentos, a conversão por origem, o diagnóstico, o histórico de retornos (compareceu, faltou, agendado, não voltou), o comparecimento mensal, a classificação de fidelizados, ativos e inativos, a exportação em CSV e a coerência dos dados de demonstração.

### Limitações e próximos passos

**Limitações**

- Os dados ficam no navegador de um único computador; não há sincronização entre usuários.
- Os perfis controlam o que aparece na interface, mas não são autenticação de verdade: em produção, o login e as permissões precisam de um servidor.
- O envio pelo WhatsApp depende de a secretária confirmar cada mensagem.

**Próximos passos**

- Backend com banco de dados, login e permissões no servidor.
- Envio automático de lembretes pela API oficial do WhatsApp.
- Agenda em visão semanal com arrastar e soltar.
- Integração com emissão de recibos e notas fiscais.

### Segurança e privacidade

- Dados de pacientes são dados pessoais e, em parte, de saúde (LGPD). A versão de demonstração usa apenas dados fictícios.
- Em produção: servidor com controle de acesso, conexão criptografada, backup e registro de quem acessou cada informação.
- O sistema não envia dados para nenhum servidor; o WhatsApp só é aberto quando a secretária clica.

### Autora

Isabel Conceição Sousa · Engenharia da Computação (UFMA) · Especialização em Ciência de Dados e IA
[LinkedIn](https://www.linkedin.com/in/isabel-sousa-49b588197) · [GitHub](https://github.com/Isabel828)
