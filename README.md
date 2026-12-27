## Gestão do Consultório

**Sistema web de gestão para consultórios e clínicas: agenda com confirmação de presença, pacientes, orçamentos, pagamentos, retornos, pesquisa de satisfação (NPS), estoque por lote e indicadores, com conta da clínica, convites para a equipe e mensagens pelo WhatsApp**

`JavaScript (módulos ES)` · `HTML e CSS` · `SVG` · `node:test` · `GitHub Pages`

[Demonstração online](https://isabel828.github.io/gestao-consultorio/) · [Funcionalidades](#funcionalidades) · [Regras de negócio](#regras-de-negócio) · [Testes](#testes-automatizados)

<img src="docs/painel.png" alt="Painel da gestora com faturamento, atendimentos de hoje, pendências e leitura do período" width="820">

*Painel da gestora: números do período, faturamento mensal, atendimentos de hoje com a confirmação, o que precisa de atenção e a leitura do período em texto. Seis meses de dados simulados de uma clínica fictícia.*

Sistema para substituir planilhas soltas na rotina de um consultório. A gestora cria a conta da clínica e convida a secretária por um código; cada pessoa entra com o próprio e-mail e senha. A secretária cadastra pacientes, monta orçamentos, agenda sessões, envia lembretes e registra quem confirmou, registra pagamentos, acompanha quem precisa voltar e envia a pesquisa de satisfação depois do atendimento. Orçamentos, lembretes de consulta, avisos de retorno, cobranças e pesquisas saem prontos para o WhatsApp do paciente. A gestora acompanha o faturamento, a conversão de orçamentos, os valores a receber, os procedimentos que mais geram receita, o comparecimento aos retornos e os clientes fidelizados, controla o estoque de produtos por lote e validade e administra os usuários.

**Acessos da demonstração:** gestora `gestora@clinicamodelo.com` (senha `gestora2026`) e secretária `secretaria@clinicamodelo.com` (senha `secretaria2026`). Os dois acessos também aparecem na tela de login. Para testar a entrada de uma nova secretária, use "Recebi um convite" com o código `7KQM-4TXA`; para começar do zero, use "Criar conta da clínica".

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
| Faltas nas consultas | Lembrete pelo WhatsApp, registro de quem confirmou, remarcação e comparação de faltas entre quem confirmou e quem não confirmou |
| Não saber se os pacientes estão satisfeitos | Pesquisa de 0 a 10 pelo WhatsApp depois do atendimento, NPS por mês e por procedimento, comentários e contato com quem deu nota baixa |
| Começar a usar sem depender de ninguém | Conta da clínica criada na tela de login, primeiros passos no painel e convite com código para a secretária |
| Não saber quanto falta receber | Situação de cada orçamento (pago, parcial, pendente) e lista de saldos com mensagem de cobrança |
| Sem indicadores para decidir | Painel com faturamento, ticket médio, conversão por origem do paciente e receita por procedimento |
| Acesso igual para todos | Login com e-mail e senha; a secretária não vê indicadores, estoque, preços nem usuários |
| Não saber quem fez o quê | Histórico de ações com usuário, data e hora |
| Produto vencido ou em falta | Estoque por lote e validade, alerta de mínimo e de vencimento, baixa automática ao registrar o atendimento |
| Não saber em quem foi aplicado um lote | Rastreabilidade: cada uso fica ligado à paciente e ao lote, nos dois sentidos |
| Não saber o custo de cada procedimento | Custo de material por sessão e margem, pelo preço médio das compras |

### Tecnologias

| Camada | Tecnologia | Uso |
|---|---|---|
| Interface | HTML, CSS e JavaScript (módulos ES) | Telas, formulários e navegação, sem bibliotecas externas |
| Gráficos | SVG gerado pelo próprio código | Faturamento e comparecimento mensal |
| Senhas | Web Crypto (PBKDF2-SHA256, 100 mil iterações, sal por usuário) | Senhas nunca guardadas em texto |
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
│   ├── app.js                 # Telas, formulários, navegação, login e armazenamento
│   ├── logica.js              # Regras de atendimento, indicadores e mensagens
│   ├── estoque.js             # Lotes, validade, baixa nos atendimentos e rastreabilidade
│   ├── usuarios.js            # Usuários, senhas com hash, bloqueio e histórico
│   ├── clinica.js             # Conta da clínica e convites para a equipe
│   ├── satisfacao.js          # Confirmação de presença e pesquisa de satisfação (NPS)
│   ├── verificacao.js         # Verificação de segurança ("não sou um robô")
│   ├── demonstracao.js        # Dados da clínica fictícia
│   └── estilo.css
├── testes/                    # Testes das regras (atendimento, estoque, usuários, satisfação, clínica e verificação)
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

Abra `http://127.0.0.1:8000` e entre com um dos acessos de demonstração. O login usa a Web Crypto do navegador, que só funciona em `https` ou em `127.0.0.1`/`localhost`; abrir o arquivo direto (`file://`) não funciona. Os testes rodam com Node.js 20 ou superior:

```
npm test
```

### Funcionalidades

| Área | Secretária | Gestora | O que faz |
|---|:---:|:---:|---|
| Painel | | ✓ | Números do período, faturamento mensal com média, melhor mês e formas de pagamento, atendimentos de hoje com a confirmação, pendências, primeiros passos para clínica nova e leitura do período em texto |
| Agenda | ✓ | ✓ | Atendimentos dos próximos 7 dias, lembrete pelo WhatsApp, confirmação de presença, remarcação e registro de realizado (com baixa dos materiais) ou falta |
| Pacientes | ✓ | ✓ | Cadastro com validação de celular e de duplicidade, busca e ficha com situação, orçamentos, atendimentos, faltas, pagamentos e produtos aplicados (com lote) |
| Orçamentos | ✓ | ✓ | Vários procedimentos, quantidade, desconto e validade; aprovação, recusa e envio pelo WhatsApp |
| Financeiro | ✓ | ✓ | Pagamentos por forma, saldos a receber, cobrança pelo WhatsApp e exportação em CSV |
| Retornos | ✓ | ✓ | Histórico de retornos (compareceram, faltaram, não voltaram, taxa de retorno) e lista de pacientes a contatar |
| Satisfação | ✓ | ✓ | Pesquisas para enviar, registro da nota de 0 a 10, NPS, promotores, neutros e detratores, NPS por mês, nota por procedimento e comentários |
| Fidelização | | ✓ | Fidelizados, ativos e inativos, receita e gasto médio dos fidelizados, comparecimento por mês e convite para inativos |
| Estoque | | ✓ | Produtos, entradas por lote, validade, mínimo, alertas, ajuste de inventário, descarte de vencidos, movimentações e pacientes que receberam cada lote |
| Procedimentos | | ✓ | Preço, prazo de retorno, materiais por sessão, custo de material e margem |
| Usuários | | ✓ | Convites com código, cadastro direto, perfil, desativação, redefinição de senha e histórico de ações |

<table>
  <tr>
    <td><img src="docs/agenda.png" alt="Agenda da semana com lembrete, confirmação e remarcação" width="400"></td>
    <td><img src="docs/orcamento_whatsapp.png" alt="Mensagem de orçamento pronta para o WhatsApp" width="400"></td>
  </tr>
  <tr>
    <td align="center">Agenda com confirmação de presença</td>
    <td align="center">Orçamento pronto para o WhatsApp</td>
  </tr>
</table>

<table>
  <tr>
    <td><img src="docs/criar_conta.png" alt="Criar conta da clínica" width="260"></td>
    <td><img src="docs/entrar_convite.png" alt="Entrar com código de convite" width="260"></td>
    <td><img src="docs/convite_gerado.png" alt="Convite gerado pela gestora" width="300"></td>
  </tr>
  <tr>
    <td align="center">Criar conta da clínica</td>
    <td align="center">Entrar com o convite</td>
    <td align="center">Convite gerado pela gestora</td>
  </tr>
</table>

<img src="docs/login.png" alt="Tela de login com os acessos de demonstração" width="820">

*Tela de entrada: login, criação da conta da clínica e entrada por convite.*

<img src="docs/satisfacao.png" alt="Satisfação: NPS, pesquisas pendentes, NPS por mês, nota por procedimento e comentários" width="820">

*Satisfação: NPS do período, pesquisas para enviar, evolução mensal, nota por procedimento e comentários; quem dá nota baixa recebe contato.*

<table>
  <tr>
    <td><img src="docs/registrar_nota.png" alt="Registro da nota de 0 a 10" width="400"></td>
    <td><img src="docs/baixa_estoque.png" alt="Confirmação do atendimento com os lotes que saem do estoque" width="400"></td>
  </tr>
  <tr>
    <td align="center">Registro da nota que a paciente respondeu</td>
    <td align="center">Atendimento realizado: materiais e lotes que saem do estoque</td>
  </tr>
</table>

<img src="docs/estoque.png" alt="Estoque com produtos, alertas de mínimo e validade e movimentações" width="820">

*Estoque: produto abaixo do mínimo, lote vencendo, lote vencido para descarte e últimas movimentações com paciente e usuário.*

<table>
  <tr>
    <td><img src="docs/rastreio_lote.png" alt="Lotes de um produto e pacientes que receberam o lote" width="400"></td>
    <td><img src="docs/usuarios.png" alt="Usuários e histórico de ações" width="400"></td>
  </tr>
  <tr>
    <td align="center">Rastreabilidade: quem recebeu cada lote</td>
    <td align="center">Usuários e histórico de ações</td>
  </tr>
</table>

<img src="docs/procedimentos.png" alt="Procedimentos com materiais, custo de material e margem" width="820">

*Procedimentos: materiais usados em cada sessão, custo de material e margem.*

<img src="docs/retornos.png" alt="Histórico de retornos e lista de pacientes a contatar" width="820">

*Retornos: quantos compareceram, faltaram ou não voltaram, e quem precisa ser contatado.*

<img src="docs/fidelizacao.png" alt="Fidelização: clientes fidelizados, ativos e inativos e comparecimento por mês" width="820">

*Fidelização: clientes fidelizados, ativos e inativos, comparecimento por mês e convite para quem não volta.*

### Modelo de dados

| Entidade | Campos principais | Relação |
|---|---|---|
| Paciente | nome, telefone, nascimento, origem, observações, data de cadastro | Tem orçamentos e atendimentos |
| Procedimento | nome, preço, retorno em dias, materiais por sessão | Usado nos itens do orçamento |
| Orçamento | paciente, data, itens (procedimento, quantidade, preço), desconto, validade, situação | Gera atendimentos e recebe pagamentos |
| Atendimento | orçamento, paciente, procedimento, data, hora, situação, lembrete enviado em, confirmação, pesquisa enviada em | Agendado, realizado ou falta |
| Pesquisa | atendimento, paciente, procedimento, data, nota (0 a 10), comentário, usuário | Uma por atendimento realizado |
| Convite | código, perfil, criado por, criado em, válido até, usado por, cancelado | Vira um usuário quando é aceito |
| Pagamento | orçamento, data, valor, forma | Vários por orçamento (parcelas) |
| Contato | atendimento, data | Registro do aviso de retorno |
| Produto | nome, unidade, estoque mínimo | Tem lotes; usado nos materiais do procedimento |
| Lote | produto, número, validade, quantidade, custo, fornecedor, entrada | Recebe entradas e saídas |
| Movimentação | data, tipo (entrada, uso, ajuste, descarte), lote, quantidade, atendimento, paciente, usuário, motivo | Histórico do estoque e rastreabilidade |
| Usuário | nome, e-mail, perfil, ativo, sal, hash da senha, último acesso | Faz as ações registradas |
| Histórico | data e hora, usuário, ação | Registro de quem fez o quê |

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
| Baixa de estoque | Ao marcar o atendimento como realizado, saem os materiais do procedimento, sempre do lote que vence primeiro; lote vencido nunca é usado |
| Estoque insuficiente | O atendimento não é registrado como realizado e o sistema mostra o que falta; nada é baixado pela metade |
| Entrada de produto | Exige lote, validade futura, quantidade e custo; o mesmo lote soma na quantidade, e o mesmo número com outra validade é recusado |
| Alertas de estoque | Abaixo do mínimo, em falta, lote vencendo em até 30 dias e lote vencido (que vai para descarte com motivo) |
| Custo de material | Quantidade por sessão × custo médio das compras de cada produto |
| Senha | Pelo menos 8 caracteres, com letras e números; guardada como hash PBKDF2 com sal próprio |
| Login | Usuário desativado não entra; a partir da 2ª senha errada aparece a verificação de segurança; depois de 5 erros, o login fica bloqueado por 60 segundos |
| Verificação de segurança | 5 caracteres desenhados com ruído, sem letras e números parecidos; sempre pedida ao criar conta e ao entrar com convite; cada imagem vale para uma tentativa |
| Usuários | A clínica sempre mantém uma gestora ativa, e ninguém desativa o próprio acesso |
| Conta da clínica | Quem cria vira a primeira gestora; o e-mail não pode existir em nenhuma outra clínica do navegador |
| Convite | Código de 8 caracteres sem letras ou números parecidos (0/O, 1/I/L), uso único, válido por 7 dias, pode ser cancelado |
| Confirmação | Sem lembrete → lembrete enviado → confirmado; remarcar volta o atendimento para "sem lembrete" e não aceita horário ocupado |
| Realizado e falta | Só podem ser marcados no dia do atendimento ou depois |
| NPS | % de promotores (9 e 10) menos % de detratores (0 a 6); zonas: excelência (75 ou mais), qualidade (50 a 74), aperfeiçoamento (0 a 49) e crítica |
| Pesquisa | Uma nota por atendimento, número inteiro de 0 a 10; a lista de pendentes mostra os realizados dos últimos 7 dias sem nota |

### Mensagens pelo WhatsApp

O sistema mostra a mensagem para a secretária conferir, com as opções de copiar o texto ou abrir o WhatsApp com ele pronto (`https://wa.me/55DDDNUMERO?text=...`). As mensagens usam a formatação do WhatsApp (`*negrito*` e linhas em branco entre os blocos) e evitam linhas começando com "-", que o aplicativo transforma em lista recuada. Pacientes da demonstração têm telefones fictícios: para eles a mensagem só é exibida na tela. Para testar o envio, cadastre um paciente com o seu próprio número.

| Mensagem | Exemplo |
|---|---|
| Orçamento | "Olá, Larissa! Segue o seu orçamento da *Clínica Modelo*: Microagulhamento: R$ 450,00 · Peeling químico: R$ 350,00 · *Total: R$ 800,00* · Válido até 01/01/2027." |
| Lembrete | "Lembrete da Clínica Modelo: seu horário de peeling químico é em 28/12/2026 às 14:00. Por favor, confirme sua presença." |
| Retorno | "Está na hora do seu retorno (preenchimento labial). Quer que a gente agende um horário para você?" |
| Cobrança | "Consta um saldo em aberto de R$ 400,00 referente ao seu tratamento. Se preferir, podemos enviar a chave Pix." |
| Pesquisa de satisfação | "De *0 a 10*, quanto você recomendaria a nossa clínica para uma amiga ou alguém da família?" |
| Convite (inativos) | "Faz um tempo que você não vem nos visitar. Que tal agendar uma avaliação para acompanharmos os resultados do seu tratamento?" |

As mensagens de orçamento e de lembrete foram enviadas de verdade (veja a seção seguinte). As de retorno, cobrança, convite e pesquisa aparecem abaixo no layout do WhatsApp, montadas com o texto exato que o sistema gera e com pacientes fictícios; essas quatro não foram enviadas.

<table>
  <tr>
    <td><img src="docs/whatsapp_retorno.png" alt="Simulação da mensagem de retorno no layout do WhatsApp" width="400"></td>
    <td><img src="docs/whatsapp_cobranca.png" alt="Simulação da mensagem de cobrança no layout do WhatsApp" width="400"></td>
  </tr>
  <tr>
    <td align="center">Retorno (simulação)</td>
    <td align="center">Cobrança (simulação)</td>
  </tr>
  <tr>
    <td><img src="docs/whatsapp_convite.png" alt="Simulação do convite para paciente inativo no layout do WhatsApp" width="400"></td>
    <td><img src="docs/whatsapp_pesquisa.png" alt="Simulação da pesquisa de satisfação no layout do WhatsApp" width="400"></td>
  </tr>
  <tr>
    <td align="center">Convite para inativos (simulação)</td>
    <td align="center">Pesquisa de satisfação (simulação)</td>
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
| Login sem servidor, mas com hash de senha | Mantém a demonstração gratuita no GitHub Pages sem guardar nenhuma senha em texto; o limite fica explicado em Limitações |
| Baixa de estoque no atendimento realizado | O material sai do estoque quando é usado, sem digitação extra, e fica ligado à paciente e ao lote |
| Uma chave de armazenamento por clínica | Várias clínicas podem ser testadas no mesmo navegador sem misturar dados, e a demonstração continua disponível |
| Verificação desenhada no próprio sistema | Funciona sem chave de serviço externo na demonstração; em produção, o mesmo lugar recebe reCAPTCHA, hCaptcha ou Turnstile com conferência no servidor |
| Convite em vez de autocadastro da secretária | Ninguém de fora entra na clínica; a gestora decide o perfil e o código expira |
| Confirmação registrada pela secretária | O link `wa.me` não recebe respostas; quem lê a resposta no WhatsApp registra no sistema |
| Comparar faltas de confirmados e não confirmados | Mostra, com os dados da própria clínica, se vale a pena insistir no lembrete |
| NPS em vez de média simples | Indicador conhecido no mercado, que separa quem indica a clínica de quem pode falar mal dela |
| Primeiro o lote que vence antes | Evita perder produto por vencimento |
| Atendimento não fecha sem material | Impede estoque negativo e mostra o que precisa ser comprado |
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
| Regras de atendimento | `node --test testes/logica.test.mjs` | 15 testes, 15 aprovados |
| Estoque | `node --test testes/estoque.test.mjs` | 7 testes, 7 aprovados |
| Usuários e senhas | `node --test testes/usuarios.test.mjs` | 7 testes, 7 aprovados |
| Confirmação e satisfação | `node --test testes/satisfacao.test.mjs` | 8 testes, 8 aprovados |
| Conta da clínica e convites | `node --test testes/clinica.test.mjs` | 4 testes, 4 aprovados |
| Verificação de segurança | `node --test testes/verificacao.test.mjs` | 3 testes, 3 aprovados |

Os testes verificam os perfis de acesso, as datas, a normalização e validação de telefones, o link do WhatsApp, a validação e a duplicidade de pacientes, o total do orçamento com desconto, a situação do pagamento, o vencimento de orçamentos, os textos das mensagens, os retornos pendentes (falta não conta como volta, agendamento resolve a pendência, contato registrado), os indicadores do período, o faturamento mensal, o ranking de procedimentos, a conversão por origem, o diagnóstico, o histórico de retornos (compareceu, faltou, agendado, não voltou), o comparecimento mensal, a classificação de fidelizados, ativos e inativos, a exportação em CSV e a coerência dos dados de demonstração. No estoque: entrada e lote repetido, validação, baixa pelo lote que vence primeiro sem usar lote vencido, recusa quando falta material, alertas, ajuste, custo médio e a coerência entre o saldo de cada lote e as suas movimentações. Nos usuários: hash com sal, login com senha certa e errada, usuário desativado, troca de senha, validação do cadastro, bloqueio por tentativas e a regra de sempre haver uma gestora ativa. Na satisfação: situação da confirmação, faltas de confirmados e não confirmados, resumo do dia, remarcação com conflito de horário, cálculo e zonas do NPS, registro da nota (inteira, de 0 a 10, uma por atendimento), pesquisas pendentes, texto da mensagem e coerência das pesquisas da demonstração. Na clínica: validação da conta, clínica nova vazia com a gestora, formato do código e convite de uso único, com validade e cancelamento. Na verificação: caracteres permitidos, conferência sem diferenciar maiúsculas e momento em que o login passa a pedir a verificação.

### Limitações e próximos passos

**Limitações**

- Os dados ficam no navegador de um único computador; não há sincronização entre usuários.
- O login organiza os acessos, mas não protege os dados de verdade: tudo fica no navegador, e quem tem acesso ao computador consegue ler o armazenamento local. As senhas estão protegidas por hash, mas, em produção, o login, as permissões e os dados precisam ficar em um servidor.
- A verificação de segurança é conferida no navegador: barra envios automáticos simples, mas não substitui um serviço de CAPTCHA validado no servidor. Também não tem versão em áudio para pessoas com deficiência visual.
- O estoque considera um único local de armazenamento e não controla frascos abertos parcialmente (por exemplo, unidades de toxina divididas entre pacientes).
- O envio pelo WhatsApp depende de a secretária confirmar cada mensagem.

**Próximos passos**

- Backend com banco de dados, login e permissões no servidor.
- Pedido de compra gerado a partir dos produtos abaixo do mínimo.
- Receber as respostas de confirmação e de pesquisa automaticamente pela API oficial do WhatsApp.
- Envio automático de lembretes pela API oficial do WhatsApp.
- Agenda em visão semanal com arrastar e soltar.
- Integração com emissão de recibos e notas fiscais.

### Segurança e privacidade

- Dados de pacientes são dados pessoais e, em parte, de saúde (LGPD). A versão de demonstração usa apenas dados fictícios.
- Senhas guardadas apenas como hash PBKDF2-SHA256 com sal por usuário; comparação sem interromper no primeiro caractere diferente; bloqueio temporário depois de 5 tentativas erradas.
- Histórico de ações com usuário, data e hora.
- Em produção: servidor com controle de acesso, conexão criptografada, backup e registro de quem acessou cada informação.
- O sistema não envia dados para nenhum servidor; o WhatsApp só é aberto quando a secretária clica.

### Autora

Isabel Conceição Sousa · Engenharia da Computação (UFMA) · Especialização em Ciência de Dados e IA
[LinkedIn](https://www.linkedin.com/in/isabel-sousa-49b588197) · [GitHub](https://github.com/Isabel828)

### Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
