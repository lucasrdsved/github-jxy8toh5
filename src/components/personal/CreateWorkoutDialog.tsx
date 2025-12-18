import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dumbbell, Plus, Trash2, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { EXERCISE_LIBRARY, Exercise as ExerciseInfo } from "@/lib/exerciseLibrary";

// This interface defines the structure of an exercise within a workout plan
interface WorkoutExercise {
  exercise_id: string; // from EXERCISE_LIBRARY
  name: string;
  sets: number;
  reps: string;
  load: number; // Added load in kg
  rest_time: number;
  notes: string;
  video_url: string;
}

// This interface defines the final workout object
export interface Workout {
  id: string;
  student_id: string;
  title: string;
  description: string;
  workout_type: string;
  exercises: WorkoutExercise[];
  created_at: string;
}

const EMPTY_EXERCISE: Omit<WorkoutExercise, 'exercise_id' | 'name' | 'video_url'> = {
  sets: 3,
  reps: "10-12",
  load: 10,
  rest_time: 60,
  notes: "",
};

export const CreateWorkoutDialog = ({
  students,
  onWorkoutCreated,
}: {
  students: Array<{ id: string; name: string; email?: string }>;
  onWorkoutCreated: (workout: Workout) => void; // Updated callback
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [workoutType, setWorkoutType] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [exercises, setExercises] = useState<Partial<WorkoutExercise>[]>([{}]);

  const addExercise = () => {
    setExercises([...exercises, {}]);
  };

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, field: keyof WorkoutExercise, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };
  
  const handleSelectExercise = (index: number, exerciseId: string) => {
    const allExercises = EXERCISE_LIBRARY.flatMap(cat => cat.exercises);
    const selected = allExercises.find(ex => ex.id === exerciseId);
    if (selected) {
      const updated = [...exercises];
      updated[index] = { 
        ...EMPTY_EXERCISE,
        exercise_id: selected.id,
        name: selected.name,
        video_url: selected.video_url,
      };
      setExercises(updated);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      toast.error("Selecione um aluno");
      return;
    }
    if (exercises.some(ex => !ex.exercise_id)) {
      toast.error("Selecione um exercício para todos os campos");
      return;
    }

    setLoading(true);

    // Frontend-only logic, no Supabase call
    try {
      const newWorkout: Workout = {
        id: `workout_${new Date().getTime()}`,
        student_id: selectedStudent,
        title,
        description,
        workout_type: workoutType,
        exercises: exercises as WorkoutExercise[],
        created_at: new Date().toISOString(),
      };

      toast.success("Treino criado com sucesso! (Mock)");
      onWorkoutCreated(newWorkout);
      setOpen(false);
      resetForm();
    } catch (error: unknown) {
      const err = error as { message?: string } | undefined;
      toast.error(err?.message || "Erro ao criar treino (Mock)");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setWorkoutType("");
    setSelectedStudent("");
    setExercises([{}]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Dumbbell className="w-4 h-4" />
          Criar Treino
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Novo Treino</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título do Treino *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Treino A - Peito e Tríceps"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="student">Aluno *</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o aluno" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workoutType">Grupo Muscular/Tipo</Label>
            <Input
              id="workoutType"
              value={workoutType}
              onChange={(e) => setWorkoutType(e.target.value)}
              placeholder="Ex: Peito e Tríceps, Pernas, Funcional"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Observações sobre o treino..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-bold">Exercícios</Label>
              <Button type="button" variant="outline" size="sm" onClick={addExercise}>
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Exercício
              </Button>
            </div>

            {exercises.map((exercise, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3 bg-card/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                    <span className="font-medium">Exercício {index + 1}</span>
                  </div>
                  {exercises.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeExercise(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="space-y-2 col-span-2 md:col-span-4">
                    <Label>Nome do Exercício *</Label>
                    <Select
                      value={exercise.exercise_id}
                      onValueChange={(value) => handleSelectExercise(index, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um exercício" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {EXERCISE_LIBRARY.map((cat) => (
                          <div key={cat.category}>
                            <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                              {cat.category}
                            </div>
                            {cat.exercises.map((ex) => (
                              <SelectItem key={ex.id} value={ex.id}>
                                {ex.name}
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Séries</Label>
                    <Input
                      type="number"
                      min="1"
                      value={exercise.sets}
                      onChange={(e) => updateExercise(index, "sets", parseInt(e.target.value))}
                      disabled={!exercise.exercise_id}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Repetições</Label>
                    <Input
                      value={exercise.reps}
                      onChange={(e) => updateExercise(index, "reps", e.target.value)}
                      placeholder="Ex: 12 ou 8-12"
                      disabled={!exercise.exercise_id}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Carga (kg)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={exercise.load}
                      onChange={(e) => updateExercise(index, "load", parseInt(e.target.value))}
                      placeholder="Ex: 25"
                      disabled={!exercise.exercise_id}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Descanso (s)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="5"
                      value={exercise.rest_time}
                      onChange={(e) => updateExercise(index, "rest_time", parseInt(e.target.value))}
                      disabled={!exercise.exercise_id}
                    />
                  </div>

                  <div className="space-y-2 col-span-2 md:col-span-4">
                    <Label>Observações</Label>
                    <Input
                      value={exercise.notes}
                      onChange={(e) => updateExercise(index, "notes", e.target.value)}
                      placeholder="Ex: Cadência, técnica..."
                      disabled={!exercise.exercise_id}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar Treino"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
