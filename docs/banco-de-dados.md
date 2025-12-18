# Documentação do Banco de Dados

O projeto utiliza o **Supabase** (PostgreSQL) como banco de dados relacional. A estrutura é projetada para suportar a relação entre Personal Trainers e Alunos, com ênfase na segurança e privacidade dos dados através de Row Level Security (RLS).

## 📊 Diagrama Entidade-Relacionamento (Conceitual)

*   **Profiles** (Usuários do sistema)
    *   1 Personal -> N Students
*   **Students** (Alunos gerenciados)
    *   1 Student -> N Workouts (Treinos atribuídos)
    *   1 Student -> N Workout Logs (Histórico)
*   **Workouts** (Modelos de Treino)
    *   1 Workout -> N Exercises
*   **Exercises** (Detalhes do exercício)

## 🗄 Tabelas

### `public.profiles`
Armazena informações públicas dos usuários e estende a tabela `auth.users` do Supabase.

| Coluna | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, Referência ao `auth.users(id)`. |
| `name` | `text` | Nome completo do usuário. |
| `user_type` | `text` | Tipo de usuário: `'personal'` ou `'student'`. |
| `created_at` | `timestamptz` | Data de criação. |
| `updated_at` | `timestamptz` | Data de atualização. |

**Políticas RLS:**
*   Leitura e Atualização apenas pelo próprio usuário.

---

### `public.students`
Tabela que vincula um aluno a um personal trainer. Contém dados físicos e anamnese.

| Coluna | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, Identificador único. |
| `personal_id` | `uuid` | FK para `profiles(id)`. O Personal responsável. |
| `name` | `text` | Nome do aluno. |
| `email` | `text` | Email do aluno (usado para vínculo). |
| `phone` | `text` | Telefone de contato. |
| `birth_date` | `date` | Data de nascimento. |
| `weight` | `numeric` | Peso atual. |
| `height` | `numeric` | Altura. |
| `goal` | `text` | Objetivo do treino. |
| `restrictions` | `text` | Restrições médicas ou físicas. |

**Políticas RLS:**
*   Personais têm acesso total (CRUD) apenas aos alunos vinculados ao seu ID (`personal_id`).

---

### `public.workouts`
Cabeçalho dos treinos criados pelos personals para os alunos.

| Coluna | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK. |
| `personal_id` | `uuid` | FK para `profiles(id)`. Criador do treino. |
| `student_id` | `uuid` | FK para `students(id)`. Aluno alvo (opcional se for template). |
| `title` | `text` | Título do treino (ex: "Treino A - Superiores"). |
| `description` | `text` | Instruções gerais. |
| `workout_type` | `text` | Categoria (ex: Hipertrofia, Cardio). |

**Políticas RLS:**
*   Personais gerenciam seus próprios treinos.
*   Alunos podem visualizar treinos atribuídos a eles (`student_id` coincide com seu registro).

---

### `public.exercises`
Lista de exercícios que compõem um treino.

| Coluna | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK. |
| `workout_id` | `uuid` | FK para `workouts(id)`. |
| `name` | `text` | Nome do exercício. |
| `sets` | `integer` | Número de séries. |
| `reps` | `text` | Repetições (ex: "12", "10-12", "Falha"). |
| `rest_time` | `integer` | Tempo de descanso em segundos. |
| `notes` | `text` | Observações específicas. |
| `video_url` | `text` | Link para vídeo demonstrativo. |
| `order_index` | `integer` | Ordem de exibição no treino. |

**Políticas RLS:**
*   Herda permissões da tabela `workouts`. Se o usuário vê o treino, vê os exercícios.

---

### `public.workout_logs`
Registro de execução de treinos pelos alunos.

| Coluna | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK. |
| `student_id` | `uuid` | FK para `students(id)`. Quem executou. |
| `workout_id` | `uuid` | FK para `workouts(id)`. Qual treino foi feito. |
| `completed_at` | `timestamptz` | Data e hora da conclusão. |
| `duration_minutes` | `integer` | Duração total do treino. |
| `difficulty_rating` | `integer` | Avaliação de esforço (1-5). |
| `notes` | `text` | Feedback do aluno. |

**Políticas RLS:**
*   Alunos podem ver e inserir seus próprios logs.
*   Personais podem ver os logs de seus alunos.

## ⚙️ Funções e Triggers

### `handle_new_user`
Trigger disparado automaticamente após um cadastro no Supabase Auth (`auth.users`).
*   Cria uma entrada correspondente na tabela `public.profiles`.
*   Preenche `name` e `user_type` com base nos metadados do usuário.

### `update_updated_at_column`
Trigger padrão para atualizar automaticamente a coluna `updated_at` antes de qualquer update nas tabelas principais.
