export interface Exercise {
  id: string;
  name: string;
  instructions: string;
  video_url: string;
}

export interface ExerciseCategory {
  category: string;
  exercises: Exercise[];
}

export const EXERCISE_LIBRARY: ExerciseCategory[] = [
  {
    category: "Peito",
    exercises: [
      {
        id: "chest_001",
        name: "Supino Reto com Barra",
        instructions: "Deite-se no banco, pegue a barra com as mãos um pouco mais afastadas que a largura dos ombros. Desça a barra até o peito e empurre de volta à posição inicial.",
        video_url: "https://i.imgur.com/s5b9v3g.gif",
      },
      {
        id: "chest_002",
        name: "Supino Inclinado com Halteres",
        instructions: "Deite-se em um banco inclinado, segure os halteres na altura do peito com as palmas para frente. Empurre os halteres para cima até que os braços estejam estendidos.",
        video_url: "https://i.imgur.com/MIaPSfC.gif",
      },
      {
        id: "chest_003",
        name: "Cross Over",
        instructions: "Posicione-se no meio de uma máquina de polia dupla. Segure as alças, incline o corpo para frente e puxe as alças para baixo e para frente do corpo, cruzando as mãos.",
        video_url: "https://i.imgur.com/1tH4tJg.gif",
      },
    ],
  },
  {
    category: "Costas",
    exercises: [
      {
        id: "back_001",
        name: "Barra Fixa",
        instructions: "Segure a barra com as mãos mais afastadas que a largura dos ombros, palmas para frente. Puxe o corpo para cima até que o queixo passe da barra.",
        video_url: "https://i.imgur.com/JPCmJ1p.gif",
      },
      {
        id: "back_002",
        name: "Remada Curvada",
        instructions: "Incline o tronco para frente, mantendo as costas retas. Puxe a barra em direção à parte inferior do peito.",
        video_url: "https://i.imgur.com/v15xQcW.gif",
      },
      {
        id: "back_003",
        name: "Levantamento Terra",
        instructions: "Agache-se com as costas retas e segure a barra. Levante-se estendendo as pernas e o quadril, mantendo a barra próxima ao corpo.",
        video_url: "https://i.imgur.com/bA5y6yX.gif",
      },
    ],
  },
  {
    category: "Ombros",
    exercises: [
      {
        id: "shoulder_001",
        name: "Desenvolvimento com Halteres",
        instructions: "Sentado ou em pé, segure os halteres na altura dos ombros. Empurre-os para cima até que os braços estejam totalmente estendidos.",
        video_url: "https://i.imgur.com/uB5x3yT.gif",
      },
      {
        id: "shoulder_002",
        name: "Elevação Lateral",
        instructions: "Em pé, segure os halteres ao lado do corpo. Levante os braços para os lados até a altura dos ombros, mantendo uma leve flexão nos cotovelos.",
        video_url: "https://i.imgur.com/JpG2g7g.gif",
      },
    ],
  },
  {
    category: "Bíceps",
    exercises: [
      {
        id: "biceps_001",
        name: "Rosca Direta com Barra",
        instructions: "Segure a barra com as palmas para cima. Flexione os cotovelos, trazendo a barra em direção ao peito, sem mover os ombros.",
        video_url: "https://i.imgur.com/zcl4jZc.gif",
      },
      {
        id: "biceps_002",
        name: "Rosca Martelo",
        instructions: "Segure os halteres com as palmas voltadas uma para a outra (pegada neutra). Flexione os cotovelos, levantando os pesos.",
        video_url: "https://i.imgur.com/d5lA6xG.gif",
      },
    ],
  },
  {
    category: "Tríceps",
    exercises: [
      {
        id: "triceps_001",
        name: "Tríceps Pulley",
        instructions: "Em pé, de frente para a polia alta, segure a barra com as palmas para baixo. Estenda os cotovelos para baixo, mantendo os braços junto ao corpo.",
        video_url: "https://i.imgur.com/4f7eK6C.gif",
      },
      {
        id: "triceps_002",
        name: "Mergulho em Paralelas",
        instructions: "Apoie as mãos nas barras paralelas e levante o corpo. Desça lentamente flexionando os cotovelos até que os ombros fiquem abaixo deles e empurre de volta.",
        video_url: "https://i.imgur.com/Jtq3g7I.gif",
      },
    ],
  },
  {
    category: "Pernas",
    exercises: [
      {
        id: "legs_001",
        name: "Agachamento Livre",
        instructions: "Com a barra nas costas, agache como se fosse sentar em uma cadeira, mantendo as costas retas e os joelhos alinhados com os pés. Volte à posição inicial.",
        video_url: "https://i.imgur.com/pYm3y5F.gif",
      },
      {
        id: "legs_002",
        name: "Leg Press",
        instructions: "Sente-se na máquina e coloque os pés na plataforma. Empurre a plataforma para longe de você, estendendo os joelhos, e retorne de forma controlada.",
        video_url: "https://i.imgur.com/t4g5c6A.gif",
      },
      {
        id: "legs_003",
        name: "Stiff",
        instructions: "Segure a barra ou halteres na frente do corpo. Incline o tronco para frente, mantendo as pernas quase retas e as costas retas, e retorne.",
        video_url: "https://i.imgur.com/mG8g3gR.gif",
      },
    ],
  },
  {
    category: "Abdômen",
    exercises: [
      {
        id: "abs_001",
        name: "Prancha",
        instructions: "Apoie os antebraços e os dedos dos pés no chão. Mantenha o corpo reto como uma prancha, contraindo o abdômen e os glúteos.",
        video_url: "https://i.imgur.com/gC1y3zB.gif",
      },
      {
        id: "abs_002",
        name: "Elevação de Pernas",
        instructions: "Deitado de costas, levante as pernas estendidas em direção ao teto e desça-as lentamente sem tocar no chão.",
        video_url: "https://i.imgur.com/fX4g3gS.gif",
      },
    ],
  },
];