# Auditoria — separação das experiências Web e Mobile

**Data:** 2026-12-01  
**Repositório:** `FernandeLuan/CasaDoOleiro`  
**Base analisada:** `main` em `58db791bc550fabca4851175a087a80e45798cc1`  
**Escopo:** arquitetura de apresentação, entrypoints, navegação, CSS responsivo, serviços compartilhados, estado e riscos de migração.

## 1. Conclusão executiva

A recomendação é **separar progressivamente as experiências de interface Web e Mobile, mantendo um único núcleo de domínio e infraestrutura**.

Não recomendo criar dois repositórios independentes nem duplicar autenticação, regras, serviços Firebase ou fluxos de negócio. A separação deve ocorrer na camada de apresentação e composição.

O produto já possui duas áreas funcionais (Admin e Portal), cada uma com entrypoint próprio. Isso não equivale a uma separação por dispositivo: ambas ainda usam os mesmos documentos HTML, módulos de tela e regras CSS responsivas para adaptar a interface a larguras diferentes.

O Admin já possui um shell desktop próprio em `js/admin/admin-shell.js`, com sidebar a partir de 1024 px e navegação inferior em larguras menores. O Portal, por outro lado, mantém o shell e a navegação inferior também no desktop; `css/portal.css` limita `.portal-shell` a 840 px a partir de 760 px. Portanto, o Portal desktop não está aproveitando adequadamente a largura disponível e continua com uma composição essencialmente mobile.

## 2. Arquitetura atual observada

- Frontend estático em HTML, CSS e JavaScript clássico.
- Publicação pelo GitHub Pages.
- Firebase Authentication e Cloud Firestore como autenticação e persistência.
- Entry points separados em `admin/index.html` e `portal/index.html`.
- Serviços Firebase centralizados em `js/services`.
- Regras de domínio compartilhadas em `js/shared/domain-rules.js`.
- Estado global compartilhado por módulos de tela.
- Scripts carregados em ordem explícita; o build consolida requisições sem encapsular os módulos como ES modules, preservando o escopo clássico e a ordem de execução.

### Evidências relevantes

1. `admin/index.html` e `portal/index.html` carregam sequências extensas de scripts de infraestrutura, serviços, funcionalidades e composição.
2. `js/admin/admin-shell.js` injeta estilos e estrutura de sidebar para desktop em breakpoint de 1024 px; em telas menores mantém a navegação inferior.
3. `css/portal.css` define `.portal-shell{max-width:840px}` em telas a partir de 760 px e não apresenta um shell desktop equivalente ao Admin.
4. `css/desktop.css` amplia modais, formulários e páginas administrativas, mas funciona como camada de overrides sobre componentes originalmente mobile-first.
5. `js/shared/navigation.js` implementa navegação compartilhada e chama `render()`; o fluxo de Projetos ainda executa renderizações adicionais ao alternar loading e resultado.
6. `js/admin/app.js` e `js/portal/app.js` coordenam bootstrap e renderização por meio de funções globais e do objeto global `state`.
7. `scripts/build-site.mjs` preserva a execução de cada script clássico individualmente ao gerar bundles, evidenciando que a ordem e o escopo global são requisitos do runtime atual.

## 3. Achados e riscos

### A1 — O Portal não possui experiência desktop própria
**Severidade: alta | Evidência direta**

A área administrativa tem shell desktop, mas o Portal continua limitado a uma coluna de até 840 px e mantém a navegação inferior. Isso reduz o aproveitamento de telas grandes e limita a apresentação de planejamento, agenda, conta e projetos.

**Recomendação:** criar composição desktop específica para o Portal, com navegação lateral ou superior, cabeçalho contextual e conteúdo com largura adequada por funcionalidade. Preservar o shell mobile atual durante a migração.

### A2 — Responsividade é construída por overrides acumulados
**Severidade: alta | Evidência direta**

Há CSS mobile-first, folhas específicas de desktop e regras injetadas por JavaScript. O desktop frequentemente precisa sobrescrever limites de largura, altura, padding e regras com `!important`.

**Risco:** alterações feitas para corrigir um breakpoint podem afetar outro; a cascata torna difícil identificar o proprietário visual de um componente.

**Recomendação:** definir tokens e componentes de apresentação com ownership explícito por cliente (Web/Mobile). Evitar novos overrides globais. Migrar por tela, não reescrever todas as folhas de estilo de uma vez.

### A3 — O runtime possui acoplamento por globais e ordem de scripts
**Severidade: alta | Evidência documentada e código atual**

A auditoria de 28/11 já registrou funções globais substituídas/decoradas, módulos concorrentes, estado compartilhado e dependências da ordem de carregamento. A revisão de 26/11 também identificou acoplamento de script-order e propriedade de funcionalidades. O bootstrap Admin/Portal ainda usa `state`, `render()` e namespaces globais.

**Risco:** criar duas interfaces sem definir contratos de composição pode duplicar ou sobrescrever renderizadores e aumentar a quantidade de regressões cruzadas.

**Recomendação:** estabelecer APIs explícitas de feature e shell; reduzir gradualmente a mutação global; introduzir seletores/ações de estado e injeção de dependências em etapas.

### A4 — A separação atual é por perfil, não por dispositivo
**Severidade: média/alta | Evidência direta**

Admin e Portal são áreas distintas, mas cada uma adapta o mesmo runtime a diferentes larguras. Não existe uma camada de composição Web/Mobile claramente isolada.

**Recomendação:** manter Admin e Portal como domínios de produto, e dentro de cada domínio separar o shell e a apresentação Web da apresentação Mobile. Não confundir “Admin vs Portal” com “Web vs Mobile”.

### A5 — O build atual depende de scripts clássicos
**Severidade: alta | Evidência direta**

O build gera bundles de CSS e JavaScript, mas executa cada módulo JavaScript como um script clássico individual para preservar o ambiente lexical e as dependências globais.

**Risco:** uma migração ampla para diretórios ou bundles novos pode alterar silenciosamente a ordem, o escopo e os pontos de extensão.

**Recomendação:** não fazer migração em massa para ES modules nem mover todo o diretório `js/` nesta iniciativa. Primeiro criar fronteiras testadas e contratos; depois avaliar modernização de módulos separadamente.

### A6 — Projetos e transições têm caminhos de renderização com múltiplos estados
**Severidade: média | Evidência direta**

A navegação compartilhada renderiza a tela e, no fluxo de Projetos, alterna estados de carregamento com novas chamadas de `render()`. Isso merece revisão própria para reduzir flicker e divergência entre shell mobile e web.

**Recomendação:** separar estado de carregamento, controller de feature e renderer; garantir uma única fonte de verdade para cada tela e cobrir a navegação em Chromium e WebKit.

## 4. Arquitetura-alvo recomendada

Manter um único repositório e um único backend, com quatro responsabilidades claras:

```text
Casa do Oleiro
├── shared/
│   ├── domain/          regras puras e casos de uso
│   ├── services/        autenticação, Firestore e integrações
│   ├── state/           contratos, seletores e ações
│   └── ui-core/         tokens, acessibilidade, i18n
│
├── admin/
│   ├── mobile/          shell e apresentação mobile
│   └── web/             shell desktop e apresentação web
│
└── portal/
    ├── mobile/          shell e apresentação mobile
    └── web/             shell desktop e apresentação web
```

A estrutura acima representa a separação lógica desejada; não é uma proposta para mover todos os arquivos imediatamente. Os entrypoints de produção podem permanecer estáveis durante a migração.

### O que deve continuar compartilhado

- Firebase Authentication e sessão.
- Regras de domínio e permissões.
- Serviços e repositórios Firestore.
- Contratos de dados, validações e casos de uso.
- Internacionalização, telemetria e tokens de design quando realmente comuns.

### O que deve ser independente

- Shell, navegação e composição de páginas.
- Layout, breakpoints e hierarquia visual.
- Componentes de interação específicos de dispositivo.
- Apresentação de tabelas, filtros, cards, modais e formulários.
- Estratégias de navegação e feedback visual.

## 5. Plano de migração

### Fase 0 — Baseline e proteção
- Preservar `main` como produção.
- Registrar screenshots e fluxos de referência de Admin e Portal em mobile e desktop.
- Executar testes atuais e guardar resultados como baseline.
- Não alterar regras, índices ou dados Firestore.

**Aceite:** baseline funcional e visual disponível; nenhum comportamento de produção alterado.

### Fase 1 — Contratos e ownership
- Mapear entrypoints, ordem de scripts, globais, leitores/escritores de `state` e serviços usados por cada feature.
- Definir o proprietário de cada renderer, controller e ação.
- Criar contratos para navegação e composição de páginas.
- Bloquear novas sobrescritas globais não documentadas.

**Aceite:** toda tela crítica possui um owner identificado e dependências explícitas.

### Fase 2 — Shells independentes
- Criar shell Web do Portal sem alterar o shell mobile.
- Consolidar o shell desktop do Admin e retirar estilos injetados duplicados gradualmente.
- Separar a navegação por cliente.
- Definir breakpoints e tokens de layout por shell.

**Aceite:** alternar a apresentação de um cliente não muda o DOM/CSS estrutural do outro; ambos mantêm as mesmas regras e dados.

### Fase 3 — Migração de features
Ordem sugerida:
1. Home e navegação.
2. Projetos.
3. Planejamento e agenda.
4. Conta e perfil.
5. Administração de voluntários.
6. Grupos, ocupação e configurações.

Cada feature deve ter controller/use cases compartilhados e renderers Web/Mobile independentes.

**Aceite:** mesma funcionalidade e autorização nos dois clientes, com apresentação adequada ao dispositivo.

### Fase 4 — Redução do acoplamento
- Migrar chamadas globais para APIs explícitas.
- Reduzir mutações diretas do estado compartilhado.
- Remover adaptadores antigos somente após provar ausência de consumidores.
- Preservar a ordem de publicação até que os módulos tenham fronteiras seguras.

**Aceite:** nenhum override crítico sem contrato e nenhum módulo órfão no build.

### Fase 5 — Validação e publicação
- Testes unitários e de domínio.
- Testes de isolamento e regras Firestore no emulador.
- E2E em Chromium desktop e WebKit/iPhone.
- Testes de regressão para login, sessão, navegação, planejamento, projetos, WhatsApp, permissões e troca de unidade.
- Validar artefato de produção antes de promover para `main`.

**Aceite:** todos os checks obrigatórios passam; nenhum check obrigatório é ignorado; deploy só é declarado após confirmação do commit publicado.

## 6. Critérios de não regressão

- Mobile não pode perder navegação, safe areas, scroll ou comportamento PWA.
- Web não pode continuar presa a limites e componentes concebidos apenas para celular.
- Uma alteração visual em um cliente não deve alterar o renderer do outro.
- Regras de negócio, permissões e contratos de dados devem ser idênticos entre clientes.
- Nenhuma ampliação de permissões Firestore.
- Nenhum dado pessoal de produção em massa de testes.
- Nenhuma exclusão de módulo sem rastrear consumidores e adicionar regressões.
- Nenhuma mudança ampla de comportamento junto com movimentação massiva de arquivos.

## 7. Limites e próximos passos

Esta é uma auditoria estática baseada nos entrypoints, documentação de arquitetura, CSS, navegação, bootstrap e build disponíveis em `main`. Não foi executado profiling de runtime nem uma bateria E2E contra contas reais. O status combinado consultado para o commit-base não retornou checks registrados; portanto, esta auditoria não afirma que o CI desse commit passou.

A branch antiga `audit/architecture-decoupling-2026-11-26` está divergente de `main` (5 commits à frente e 91 atrás na comparação consultada). Seu documento contém recomendações úteis, mas não deve ser mesclada diretamente nem usada como base de implementação sem reaplicar e validar cada mudança sobre a linha atual.

**Próxima implementação recomendada:** um PR pequeno e isolado para criar o shell desktop do Portal do Voluntário, mantendo o shell mobile intacto e sem alterar serviços, regras de negócio ou Firestore. Isso valida a fronteira Web/Mobile antes de escalar a migração para as demais telas.
