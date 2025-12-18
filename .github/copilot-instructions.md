## Instruções rápidas para agentes de codificação (AI)

Objetivo: permitir que um agente comece a fazer mudanças seguras e alinhadas com o estilo do projeto em minutos.

Resumo rápido
- Stack: Vite + React 18 + TypeScript + Tailwind + Radix UI + shadcn-style components (`src/components/ui`).
- Backend: Supabase — cliente em `src/integrations/supabase/client.ts`, tipos em `src/integrations/supabase/types.ts`.

Decisão sobre gerenciador de pacotes
- Existe `bun.lockb` no repositório — prefira Bun (`bun install`, `bun run dev`). Se Bun não estiver disponível no ambiente do executor, use `npm install` / `npm run dev`. Não altere o lockfile sem confirmação humana.

Padrões e convenções essenciais
- Reutilize componentes em `src/components/ui/` (buttons, inputs, dialog primitives). Não duplique primitives.
- Hooks customizados ficam em `src/hooks/` (ex.: `use-toast.ts`). Preserve assinaturas e efeitos colaterais.
- Utilitários e lógica compartilhada em `src/lib/` (ex.: `exerciseLibrary.ts`).
- Componentes por domínio: `src/components/student/` e `src/components/personal/`.
- Rotas/páginas em `src/pages/` (use como referência de composição).

## Instruções rápidas para agentes de codificação (AI)

Objetivo
 - Permitir que um agente comece a fazer mudanças seguras e alinhadas com o estilo do projeto em minutos.

Resumo rápido
 - Stack: Vite + React 18 + TypeScript + Tailwind + Radix UI + shadcn-style components (componentes em `src/components/ui`).
 - Backend: Supabase — cliente em `src/integrations/supabase/client.ts`, tipos em `src/integrations/supabase/types.ts`.

Decisão sobre gerenciador de pacotes
 - Existe `bun.lockb` no repositório — prefira Bun (`bun install`, `bun run dev`). Se Bun não estiver disponível, use `npm install` / `npm run dev`. Não altere o lockfile sem confirmação humana.

Padrões e convenções essenciais
 - Reutilize componentes em `src/components/ui/` (buttons, inputs, dialog primitives). Não duplique primitives.
 - Hooks customizados ficam em `src/hooks/` (ex.: `use-toast.ts`). Preserve assinaturas e efeitos colaterais.
 - Utilitários e lógica compartilhada em `src/lib/` (ex.: `exerciseLibrary.ts`).
 - Componentes por domínio: `src/components/student/` e `src/components/personal/`.
 - Rotas/páginas em `src/pages/` (use como referência de composição).

Contrato mínimo de mudança (inputs/outputs)
 - Inputs: arquivos em `src/` (componentes, hooks, integrações). Evite alterações fora de `src/` salvo configs explícitos.
 - Outputs esperados: build sem erros, tipos TypeScript consistentes, nenhuma duplicação de primitives UI.
 - Erros: falha de build, quebra de tipos, criação de novo cliente Supabase.

Checklist rápido antes de abrir PR
 1. Seguir padrões (usar `src/components/ui` e `src/hooks`).
 2. Rodar `bun install` (ou `npm install`) e `bun run dev` (`npm run dev`) localmente.
 3. Executar `eslint .` e corrigir avisos importantes.
 4. Garantir que não haja múltiplos clientes Supabase.
 5. Atualizar tipos em `src/integrations/supabase/types.ts` se adicionar/alterar campos.

Integração Supabase + React Query (padrão)
 - Criar funções de serviço em `src/integrations/supabase/<resource>.ts` que retornem dados/erros.
 - Consuma com `useQuery(['<resource>', id], () => get<Resource>(id))` no componente.

Exemplo mínimo (referência, adaptar tipos):
```ts
// src/integrations/supabase/workouts.ts
import client from './client'
export async function getWorkout(id: string) {
  const { data, error } = await client.from('workouts').select('*').eq('id', id).single()
  if (error) throw error
  return data
}
// uso no componente: useQuery(['workout', id], () => getWorkout(id))
```

Pontos de atenção (cache, auth, erros comuns)
 - React Query: invalidar/atualizar chaves após mutações (`queryClient.invalidateQueries(['workouts'])`).
 - Auth: o cliente Supabase central geralmente gerencia sessão; componentes não devem armazenar tokens manualmente.
 - Erros: trate `error` retornado pelo Supabase e converta em mensagens amigáveis no UI (usar `use-toast` para notificações).

Arquivos para checar primeiro
 - `src/main.tsx` — providers (router, QueryClient, theme).
 - `src/integrations/supabase/*` — cliente e tipos.
 - `src/components/ui/*` — primitives reutilizáveis.
 - `src/pages/*` e `src/components/{student,personal}/*` — exemplos de composição e domínios.

Quando modificar configs
 - Modifique `package.json`, `vite.config.ts` ou `tailwind.config.ts` apenas quando necessário e com PR claro descrevendo impacto (build, preview, CSS). Atualize `bun.lockb` somente se estiver usando Bun e com testes locais.

O que evitar
 - Não alterar `src/integrations/supabase/client.ts` sem revisão humana.
 - Evitar duplicação de primitives em `src/components/ui`.

Assunções feitas ao escrever este guia
 - Projeto é front-end focussed; não há testes automatizados configurados no `package.json`.
 - `bun.lockb` indica preferência por Bun, mas ambientes CI podem usar npm — confirme com time.

Perguntas para confirmar com humanos
 - Gerenciador de pacotes preferido (Bun vs npm/pnpm).
 - Fluxo CI/CD e checks obrigatórios (prettier/eslint/CI) para incluir em PRs.

Fim.

