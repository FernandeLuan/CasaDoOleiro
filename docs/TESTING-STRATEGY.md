# Política de testes e regressão

## Objetivo

Preservar a estabilidade do Casa do Oleiro. Uma alteração localizada não deve ser integrada apenas porque os testes diretamente relacionados passaram: funcionalidades não alteradas também precisam continuar funcionando.

## Regra obrigatória para Pull Requests

Todo Pull Request direcionado à `main` deve passar pela suíte obrigatória de regressão completa configurada no CI. A suíte pode ser dividida em jobs, shards ou grupos paralelos para reduzir o tempo de execução, mas a divisão é exclusivamente operacional: **todos os grupos obrigatórios devem concluir com sucesso**.

Não usar seleção por arquivos alterados para dispensar grupos de regressão em PRs. A análise de impacto pode adicionar testes, nunca retirar a regressão completa obrigatória.

## Cobertura mínima no CI de PR

- Validação de build e da superfície de produção.
- Integridade de assets, sintaxe e contratos de dados.
- Testes unitários e de arquitetura.
- Testes de regras e isolamento do Firestore.
- Regressão E2E completa em Chromium.
- Regressão E2E completa em WebKit/iPhone.
- Todos os shards dos navegadores devem terminar com sucesso.

Os workflows existentes são a fonte executável dessa cobertura. Alterações futuras nos workflows devem preservar esses requisitos e manter as verificações como checks obrigatórios do PR.

## Como tratar falhas

Uma falha em qualquer área deve ser investigada, mesmo que a área não tenha sido alterada no PR. Classificar a ocorrência antes de decidir a ação:

1. **Regressão:** a mudança causou efeito colateral. Corrigir antes do merge.
2. **Falha intermitente (flaky):** reproduzir e identificar a causa ambiental, temporal ou de concorrência. Corrigir o teste ou a causa; não ignorar a falha.
3. **Teste desatualizado:** confirmar que a expectativa não representa mais o comportamento correto e atualizar o teste com justificativa.
4. **Defeito preexistente:** comprovar que já existia, registrar separadamente e avaliar sua severidade. Não ocultar a falha nem removê-la apenas para deixar o CI verde.

Não aprovar PR com checks obrigatórios falhando, pendentes ou ignorados. Exceções só podem ocorrer por decisão explícita e documentada, com risco, evidência e plano de correção.

## Critério de aprovação

Um PR só está tecnicamente validado quando todos os checks obrigatórios estão concluídos com sucesso e as falhas de revisão relevantes foram resolvidas. Testes automatizados não substituem validações reais que dependam de provedores externos, dispositivos físicos ou credenciais de produção; essas limitações devem ser declaradas no PR.

## Execução e eficiência

- Manter os testes organizados por domínio e paralelizados em shards sempre que isso não comprometer o isolamento.
- Cada shard deve usar dados e ambiente isolados e determinísticos.
- A paralelização não pode reduzir o conjunto de testes executados.
- A suíte completa permanece obrigatória em cada PR; execuções programadas podem complementar, mas nunca substituir, a validação do PR.
- Testes direcionados adicionais devem ser executados conforme o impacto da alteração, sem dispensar a regressão completa.

## Responsabilidades ao preparar um PR

A descrição do PR deve informar os módulos afetados, os testes executados, os resultados e qualquer validação manual pendente. Mudanças em autenticação, autorização, dados, contratos compartilhados ou infraestrutura devem receber análise de impacto ampliada.
