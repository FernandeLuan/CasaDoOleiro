# Etapa 1/6 — Diagnóstico e mapeamento da arquitetura

**Base analisada:** `main` em `58db791bc550fabca4851175a087a80e45798cc1` (2026-12-01).  
**Natureza:** auditoria estática de código e configuração. Não foram executadas operações em dados reais nem alteradas regras, índices ou comportamento da aplicação.

## 1. Mapa atual

| Camada | Localização | Responsabilidade observada |
|---|---|---|
| Entradas | `admin/index.html`, `portal/index.html` | Carregamento ordenado de scripts, estrutura de tela e pontos de inicialização |
| Admin | `js/admin/` | Telas, navegação e fluxos administrativos |
| Portal | `js/portal/` | Telas e fluxos do voluntário |
| Compartilhado | `js/shared/` | Estado global, DOM, navegação, UI, regras de domínio, i18n e utilitários |
| Serviços | `js/services/` | Autenticação, aplicações, planejamento, usuários, unidades, grupos, histórico e acesso |
| Firebase | `js/firebase/` | Configuração e inicialização dos clientes Firebase |
| Segurança e dados | `firestore.rules`, `firestore.indexes.json` | Regras de autorização e índices Firestore |
| Testes | `tests/` | Testes unitários, contratos arquiteturais, emulador e E2E |
| Build e auditoria | `scripts/` | Build estático, validações e inventário de dependências |

Os entrypoints carregam 113 scripts no Admin e 71 no Portal. A aplicação continua usando scripts clássicos com ordem de execução relevante; o build reduz requisições, mas não transforma esses arquivos em módulos isolados.

## 2. Fronteiras que devem ser preservadas

- Renderizadores de tela pertencem aos módulos Admin/Portal; persistência e consultas Firestore permanecem em `js/services/`.
- Regras puras de negócio permanecem em `js/shared/domain-rules.js`.
- O Firebase Authentication e as regras do Firestore continuam sendo as autoridades de sessão e autorização.
- O escopo por unidade deve permanecer aplicado nos serviços e reforçado pelas regras do Firestore.
- Consultas, limites, paginação, índices e contratos de dados não devem ser alterados durante uma refatoração visual/estrutural.
- Testes devem usar emuladores e massa isolada; dados pessoais de produção não são fixtures.
- Publicação de regras e índices deve continuar em fluxo separado e explicitamente autorizado.

## 3. Riscos arquiteturais encontrados

### R1 — Acoplamento à ordem dos scripts e ao escopo global
Os entrypoints carregam muitos scripts clássicos. Módulos publicam funções globais e alguns fluxos ainda dependem de substituição/decorators. Alterar a ordem ou o proprietário de uma função pode afetar telas distantes.

### R2 — Estado global compartilhado
Os módulos leem e escrevem um objeto global `state`. Isso dificulta identificar contratos de leitura/escrita e isolar testes de funcionalidades.

### R3 — Proprietários concorrentes de Informações da Casa
A auditoria anterior identificou markup e comportamento distribuídos entre `admin-navigation.js`, `house-info-page.js` e `admin-settings-center.js`. É necessário confirmar consumidores ativos e cobrir o modal antes de consolidar ou remover implementações.

### R4 — Módulos legados ainda carregados
A auditoria anterior identificou funções antigas em `menu.js` e `grupos.js`, embora existam módulos mais recentes para partes desses fluxos. Não remover arquivos inteiros: `menu.js` também contém lógica ativa de ocupação, e contratos antigos ainda podem ser referenciados por scripts/testes.

### R5 — Auditoria de dependências é heurística
`scripts/audit-runtime-dependencies.mjs` usa expressões regulares para inventariar estado, serviços, atribuições globais e acessos diretos ao Firestore. É útil para localizar riscos, mas não resolve integralmente aliases, chamadas dinâmicas, ordem de execução ou propriedade semântica.

### R6 — Cobertura de orçamento de consultas é parcial
Há testes para deduplicação e fluxos específicos, mas não uma medição universal para todas as entradas, reentradas, modais e trocas de unidade. Não introduzir cache persistente como atalho para ocultar leituras repetidas.

## 4. Testes e salvaguardas existentes

O repositório contém testes unitários, testes de contratos de runtime, testes de regras no emulador, testes E2E e workflows de validação. Entre os contratos relevantes estão:

- `tests/runtime-architecture.test.mjs`
- `tests/query-reads.test.mjs`
- `tests/access-scope.test.mjs`
- `tests/emulator/firestore-unit-isolation.test.mjs`
- `tests/e2e/`
- `scripts/check-real-data-contracts.sh`
- `scripts/build-site.mjs`

A suíte e os workflows existentes devem ser executados no PR que tocar cada fronteira. Um workflow verde não substitui validação visual e funcional pelo responsável do produto.

## 5. Sequência técnica recomendada

1. Reforçar inventário de proprietários de funções globais e dependências de tela, sem alterar runtime.
2. Escolher uma tela piloto de baixo acoplamento para separar apresentação e orquestração, mantendo serviços e contratos atuais.
3. Migrar uma funcionalidade por PR, com testes de leitura/escrita, permissões e regressão do fluxo afetado.
4. Só depois de comprovar ausência de consumidores, aposentar implementações duplicadas e módulos legados.
5. Medir consultas nos fluxos mais usados antes de definir orçamentos por tela.
6. Revisar CSS e dependências duplicadas apenas após estabilizar os proprietários funcionais.

## 6. Limites e bloqueios de validação visual

A auditoria é estática; não afirma que todos os fluxos foram executados em navegador ou com contas reais. A PR #124 prepara build e artefato de validação, mas o artefato não é uma URL navegável. A configuração de preview na Vercel não pôde ser habilitada por restrição de permissão (403/pro_plan_required). O workflow de homologação Firebase existente usa o mesmo projeto Firebase da aplicação, portanto não deve ser usado como ambiente de teste com dados reais.

Antes de iniciar mudanças visuais que dependam de validação do usuário no navegador, é necessário disponibilizar um preview isolado e verificável, sem sobrescrever GitHub Pages de produção nem conectar o build de PR ao Firestore de produção.

## 7. Critério de conclusão da etapa

- [x] Inventariar entrypoints, camadas, serviços, testes e workflows.
- [x] Registrar riscos arquiteturais e fronteiras que não devem ser alteradas.
- [x] Definir sequência incremental e limites de validação.
- [ ] Obter validação do usuário sobre a estratégia de preview navegável antes da etapa de implementação visual.
