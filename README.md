# Personal & Aluno 💪

PWA fitness moderno que conecta personal trainers e alunos em uma experiência única de treino e evolução.

## 📚 Documentação

A documentação completa do projeto foi expandida e organizada para facilitar o desenvolvimento e manutenção:

- **[Arquitetura do Projeto](docs/arquitetura.md)**: Entenda a estrutura de pastas, tecnologias utilizadas e o fluxo da aplicação.
- **[Banco de Dados](docs/banco-de-dados.md)**: Detalhes sobre o esquema do Supabase, tabelas, relacionamentos e segurança (RLS).
- **[Guia de Desenvolvimento](docs/guia-desenvolvimento.md)**: Instruções passo-a-passo para configurar o ambiente e rodar o projeto.

## 🚀 Visão Geral

Este projeto é uma **Single Page Application (SPA)** construída com React e TypeScript, utilizando o Supabase como backend. Ele oferece duas interfaces distintas baseadas no tipo de usuário:

1.  **Personal Trainer**: Ferramentas para gestão de alunos e criação de treinos.
2.  **Aluno**: Interface gamificada para execução de treinos e acompanhamento de progresso.

## 🛠 Tecnologias Principais

- **Frontend**: React + TypeScript + Vite
- **Estilo**: Tailwind CSS + Shadcn UI
- **Backend**: Supabase (Auth + Database + Realtime)
- **PWA**: Suporte offline e instalação mobile

## 📱 Como Começar Rápido

1.  **Instalar dependências**
    ```bash
    npm install
    ```

2.  **Configurar variáveis de ambiente**
    Crie um arquivo `.env` com suas credenciais do Supabase (veja o [Guia de Desenvolvimento](docs/guia-desenvolvimento.md)).

3.  **Rodar o projeto**
    ```bash
    npm run dev
    ```

## 📝 Roadmap

- [x] Autenticação e Perfis (Personal/Aluno)
- [x] Gestão de Alunos
- [x] Criação de Treinos
- [x] Execução de Treinos com Timer
- [ ] Chat em Tempo Real
- [ ] Biblioteca de Vídeos
- [ ] Notificações Push

---

Consulte a pasta `docs/` para informações mais detalhadas sobre cada aspecto do sistema.
