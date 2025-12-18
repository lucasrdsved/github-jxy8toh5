# Arquitetura do Projeto Personal & Aluno

Este documento descreve a arquitetura técnica do projeto "Personal & Aluno", suas principais tecnologias, estrutura de diretórios e fluxos de dados.

## 🏗 Tecnologias Principais

O projeto é construído como uma Single Page Application (SPA) moderna, focada em performance, experiência do usuário (UX) e capacidade de funcionar offline (PWA).

*   **Frontend Framework:** [React](https://react.dev/)
*   **Linguagem:** [TypeScript](https://www.typescriptlang.org/)
*   **Build Tool:** [Vite](https://vitejs.dev/)
*   **Estilização:**
    *   [Tailwind CSS](https://tailwindcss.com/) (Utility-first CSS)
    *   [Shadcn UI](https://ui.shadcn.com/) (Componentes reutilizáveis baseados em Radix UI)
    *   Animações CSS customizadas e transições fluidas.
*   **Backend as a Service (BaaS):** [Supabase](https://supabase.com/)
    *   Autenticação (Email/Senha)
    *   Banco de Dados (PostgreSQL)
    *   Realtime (Subscrições)
*   **Gerenciamento de Estado Server-Side:** [TanStack Query (React Query)](https://tanstack.com/query/latest)
*   **Roteamento:** [React Router DOM](https://reactrouter.com/)
*   **PWA:** [Vite PWA Plugin](https://vite-pwa-org.netlify.app/) para suporte offline e instalação.

## 📂 Estrutura de Diretórios

A estrutura do projeto segue um padrão modular e organizado:

```
src/
├── components/         # Componentes React
│   ├── personal/       # Componentes específicos para a visão do Personal
│   ├── student/        # Componentes específicos para a visão do Aluno
│   ├── shared/         # Componentes compartilhados entre ambas as visões
│   └── ui/             # Componentes base do Shadcn UI (botões, cards, inputs)
├── hooks/              # Custom Hooks (Lógica reutilizável)
│   ├── use-pwa.ts      # Lógica de instalação e atualização do PWA
│   ├── use-toast.ts    # Sistema de notificações toast
│   └── ...
├── integrations/       # Configurações de serviços externos
│   └── supabase/       # Cliente e tipos gerados do Supabase
├── lib/                # Utilitários e funções auxiliares
├── pages/              # Páginas da aplicação (Rotas)
│   ├── Auth.tsx        # Página de Login/Cadastro
│   ├── Index.tsx       # Landing Page
│   └── ...             # Dashboards e páginas de treino
├── App.tsx             # Componente raiz e definição de rotas
└── main.tsx            # Ponto de entrada da aplicação
```

## 🔄 Fluxo de Autenticação e Navegação

O sistema possui um fluxo de autenticação centralizado que direciona o usuário para a interface correta baseada no seu tipo (`user_type`).

1.  **Entrada:** O usuário acessa a aplicação.
2.  **Verificação de Sessão (`Index.tsx`):**
    *   O sistema verifica se existe uma sessão ativa no Supabase.
    *   Também verifica se existe um "mockUser" (para desenvolvimento/testes locais).
3.  **Redirecionamento:**
    *   Se não autenticado: Permanece na Landing Page ou vai para `/auth`.
    *   Se autenticado: O sistema lê o metadado `user_type` do usuário.
        *   `user_type = 'personal'` -> Redireciona para `/personal/dashboard`
        *   `user_type = 'student'` -> Redireciona para `/student/dashboard`

## 👥 Modo Dual (Personal vs. Aluno)

A aplicação opera em dois modos distintos, compartilhando a mesma base de código mas apresentando interfaces e funcionalidades diferentes.

### Visão do Personal
*   **Foco:** Gerenciamento.
*   **Funcionalidades:**
    *   Cadastro e listagem de alunos.
    *   Criação e edição de treinos (CRUD).
    *   Visualização de logs de treino dos alunos.
*   **Segurança:** Acesso restrito via RLS aos alunos vinculados ao seu ID.

### Visão do Aluno
*   **Foco:** Execução e Acompanhamento.
*   **Funcionalidades:**
    *   Visualização dos treinos atribuídos.
    *   Interface de execução de treino (Timer, vídeos).
    *   Histórico de treinos realizados.
*   **Segurança:** Acesso de leitura apenas aos seus próprios dados e treinos atribuídos.

## 📱 PWA e Offline

A aplicação é configurada como um Progressive Web App.
*   Possui um Service Worker que faz cache de assets estáticos.
*   Gerencia o estado online/offline através do componente `OfflineIndicator`.
*   Permite instalação na tela inicial de dispositivos móveis.
