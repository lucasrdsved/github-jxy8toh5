# Revisão: Auth.tsx — Próximas tarefas

> Nota: foi adicionado um mock global do Supabase em `src/integrations/supabase/client.ts` para ambientes de desenvolvimento (`import.meta.env.DEV`).
> Para desativar o mock, remova a condição ou altere a checagem para o seu fluxo desejado.

Este documento lista o que falta fazer após a revisão inicial de `src/pages/Auth.tsx` e sugestões de prioridade e implementação.

## Objetivo
Consolidar ações pendentes, melhorias de qualidade e próximos passos para finalizar o fluxo de autenticação (incluindo mocks e integração com Supabase).

## O que falta fazer (itens recomendados)

1. Remover ou migrar o mock login de demonstração
   - Descrição: Atualmente o app contém um fluxo de login mock (`aluno@teste.com`, `personal@teste.com`) usado para demos.
   - Opções:
     - Remover por completo quando apenas produção for usada.
     - Mover para um utilitário de desenvolvimento (p.ex. `src/lib/devMock.ts`) ativado por ENV (NODE_ENV !== 'production').
   - Prioridade: Alta (se quiser evitar código de demo em produção).

2. Extrair `mockLogin` para utilitário compartilhado
   - Descrição: Função foi adicionada localmente; se existir uso em outras páginas, movê-la para `src/lib/`.
   - Prioridade: Média.

3. Melhorar tratamento de erros e feedback no formulário
   - Descrição: Hoje os erros do Supabase são mostrados via `toast`. Considerar exibir mensagens inline no formulário e mapear mensagens técnicas para texto amigável.
   - Prioridade: Alta.

4. Validações adicionais no cliente
   - Descrição: Validar formato de email, força de senha (política), e comprimento já no client antes do submit.
   - Prioridade: Média.

5. Acessibilidade e UX
   - Descrição: Rever tab order, adicionar `aria-describedby` para erros, oferecer opção de "mostrar senha", e garantir labels e roles apropriados.
   - Prioridade: Média.

6. Testes automatizados
   - Descrição: Adicionar testes unitários/integração para os componentes do fluxo de login (pok: happy path + 1 erro + mock login).
   - Ferramentas sugeridas: Vitest + React Testing Library.
   - Prioridade: Média-Alta.

7. Cobertura de tipos e contrato com Supabase
   - Descrição: Revisar `src/integrations/supabase/types.ts` e garantir que `user_metadata.user_type` esteja tipado e utilizado de forma segura.
   - Prioridade: Média.

8. Melhorias de build / performance (observação do build)
   - Descrição: O build gerou um aviso de chunks grandes (>500KB). Considerar code-splitting dinâmico para rotas pesadas.
   - Prioridade: Baixa-Média (dependendo do impacto no carregamento inicial).

9. Revisar gerenciamento de sessão
   - Descrição: Confirmar que o cliente Supabase (`src/integrations/supabase/client.ts`) está configurado corretamente para o fluxo de sessão esperado e que não há criação de clientes extras.
   - Prioridade: Alta.

## Ações sugeridas (curto prazo)
- Mover `mockLogin` para `src/lib/devMock.ts` e condicionar seu uso via `import.meta.env.DEV` ou `NODE_ENV`.
- Implementar validação de entrada mínima (email regex, min length de senha) antes do submit.
- Substituir toasts de erro por mensagens inline nos campos relevantes (ex.: erro de senha/email).
- Adicionar `aria-live` region para toasts ou mensagens de sucesso/erro para melhorar a acessibilidade.

## Como testar localmente

1. Rodar instalação (se necessário):

```bash
# Se estiver usando bun
bun install
bun run dev

# ou com npm
npm install
npm run dev
```

2. Verificar build e tipos:

```bash
npm run build
npx tsc --noEmit
```

3. Testes (se adicionados):

```bash
# Exemplo com vitest
npm run test
```

## Arquivos relevantes
- `src/pages/Auth.tsx` — arquivo revisado.
- `src/integrations/supabase/client.ts` — cliente supabase.
- `src/integrations/supabase/types.ts` — tipos supabase.
- `src/lib/` — sugerido para utilitários como `devMock.ts`.

## Observações finais
Se quiser, posso:
- Criar o utilitário `src/lib/devMock.ts` e condicionar seu uso por ambiente.
- Remover o mock login imediatamente e adaptar as páginas de demo.
- Abrir um PR com as mudanças implementadas.

---
Arquivo gerado automaticamente pela revisão do `Auth.tsx` em `main`.
