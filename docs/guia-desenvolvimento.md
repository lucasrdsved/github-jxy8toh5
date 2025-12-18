# Guia de Desenvolvimento

Este guia descreve como configurar o ambiente de desenvolvimento, rodar o projeto localmente e realizar o build para produção.

## 🛠 Pré-requisitos

Certifique-se de ter as seguintes ferramentas instaladas em sua máquina:

*   **Node.js**: Versão 18 ou superior.
*   **npm** ou **yarn** ou **bun**: Gerenciador de pacotes.
*   **Git**: Controle de versão.

## 🚀 Instalação e Configuração

1.  **Clone o repositório:**
    ```bash
    git clone <url-do-repositorio>
    cd <nome-da-pasta>
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    # ou
    yarn install
    # ou
    bun install
    ```

3.  **Configuração do Ambiente (.env):**
    O projeto depende do Supabase. Você precisa configurar as variáveis de ambiente. Crie um arquivo `.env` na raiz do projeto (baseado em `.env.example` se existir) com as seguintes chaves:

    ```env
    VITE_SUPABASE_URL=seu_projeto_url
    VITE_SUPABASE_ANON_KEY=sua_chave_anonima
    ```

    *Essas chaves podem ser encontradas no painel do seu projeto no Supabase.*

## 💻 Rodando Localmente

Para iniciar o servidor de desenvolvimento (com Hot Module Replacement):

```bash
npm run dev
```

A aplicação estará disponível geralmente em `http://localhost:8080` (ou outra porta indicada no terminal).

## 🏗 Build para Produção

Para gerar os arquivos otimizados para produção:

```bash
npm run build
```

Os arquivos gerados estarão na pasta `dist/`. Você pode testar o build localmente com:

```bash
npm run preview
```

## ✅ Padrões de Código

*   **Linter:** O projeto utiliza ESLint. Certifique-se de que não há erros antes de commitar.
*   **TypeScript:** O projeto é estritamente tipado. Evite usar `any` sempre que possível. Defina interfaces para suas props e dados.
*   **Componentes:** Utilize componentes funcionais e Hooks. Mantenha os componentes pequenos e focados.
*   **Commits:** Escreva mensagens de commit claras e descritivas.

## 📦 Deploy

O projeto é configurado para ser facilmente implantado em plataformas como Vercel, Netlify ou Lovable.

1.  Conecte seu repositório à plataforma de hospedagem.
2.  Configure as variáveis de ambiente (`VITE_SUPABASE_URL`, etc.) no painel da plataforma.
3.  O comando de build (`npm run build`) será detectado automaticamente.
