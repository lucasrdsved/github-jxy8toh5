// Mock data para desenvolvimento frontend
export const mockExercises = [
  {
    id: "1",
    name: "Supino Reto",
    category: "Peito",
    videoUrl: "https://example.com/supino.mp4",
    instructions: "Deite no banco, segure a barra com pegada média, desça controlado até o peito e empurre para cima.",
    muscleGroups: ["Peitoral", "Tríceps", "Deltoides"]
  },
  {
    id: "2", 
    name: "Agachamento Livre",
    category: "Pernas",
    videoUrl: "https://example.com/agachamento.mp4",
    instructions: "Pés na largura dos ombros, desça até 90° e suba controlado.",
    muscleGroups: ["Quadríceps", "Glúteos", "Panturrilha"]
  },
  {
    id: "3",
    name: "Remada Curvada",
    category: "Costas", 
    videoUrl: "https://example.com/remada.mp4",
    instructions: "Incline o tronco, puxe a barra até o abdômen mantendo cotovelos próximos ao corpo.",
    muscleGroups: ["Latíssimo", "Romboides", "Bíceps"]
  },
  {
    id: "4",
    name: "Desenvolvimento Militar",
    category: "Ombros",
    videoUrl: "https://example.com/desenvolvimento.mp4", 
    instructions: "Em pé, empurre a barra de cima da cabeça até extensão completa dos braços.",
    muscleGroups: ["Deltoides", "Tríceps", "Core"]
  },
  {
    id: "5",
    name: "Rosca Direta",
    category: "Braços",
    videoUrl: "https://example.com/rosca.mp4",
    instructions: "Braços estendidos, flexione os cotovelos levando a barra até o peito.",
    muscleGroups: ["Bíceps", "Antebraços"]
  }
];

export const mockMessages = [
  {
    id: "1",
    senderId: "personal1",
    receiverId: "student1", 
    content: "Oi João! Como foi o treino de hoje?",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    type: "text",
    isRead: true
  },
  {
    id: "2",
    senderId: "student1",
    receiverId: "personal1",
    content: "Foi ótimo! Consegui aumentar a carga no supino 💪",
    timestamp: new Date(Date.now() - 3000000).toISOString(), 
    type: "text",
    isRead: true
  },
  {
    id: "3",
    senderId: "personal1", 
    receiverId: "student1",
    content: "Perfeito! Vamos focar em hipertrofia na próxima semana.",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    type: "text",
    isRead: false
  }
];

export const mockNotifications = [
  {
    id: "1",
    title: "Novo treino disponível!",
    message: "Seu personal criou um treino de peito e tríceps para hoje.",
    timestamp: new Date(Date.now() - 900000).toISOString(),
    type: "workout",
    isRead: false
  },
  {
    id: "2", 
    title: "Mensagem do Personal",
    message: "Carlos enviou uma nova mensagem para você.",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    type: "message", 
    isRead: true
  },
  {
    id: "3",
    title: "Parabéns! 🔥",
    message: "Você completou 7 dias consecutivos de treino!",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    type: "achievement",
    isRead: false
  }
];

export const mockMeasurements = [
  { date: "2024-01-01", weight: 75.5, bodyFat: 15.2, muscle: 42.1 },
  { date: "2024-01-15", weight: 76.2, bodyFat: 14.8, muscle: 42.8 },
  { date: "2024-02-01", weight: 77.0, bodyFat: 14.5, muscle: 43.2 },
  { date: "2024-02-15", weight: 77.8, bodyFat: 14.1, muscle: 43.9 },
  { date: "2024-03-01", weight: 78.5, bodyFat: 13.8, muscle: 44.5 }
];

export const mockWorkoutTemplates = [
  {
    id: "1",
    name: "Peito e Tríceps",
    category: "Hipertrofia",
    duration: 60,
    exercises: [
      { exerciseId: "1", sets: 4, reps: "8-12", rest: 90, weight: "80kg" },
      { exerciseId: "5", sets: 3, reps: "10-15", rest: 60, weight: "15kg" }
    ]
  },
  {
    id: "2", 
    name: "Pernas Completo",
    category: "Força",
    duration: 75,
    exercises: [
      { exerciseId: "2", sets: 5, reps: "5-8", rest: 120, weight: "100kg" }
    ]
  }
];