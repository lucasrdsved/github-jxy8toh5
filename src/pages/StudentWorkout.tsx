import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { WorkoutExecution } from "@/components/student/WorkoutExecution";
import { WorkoutFeedback } from "@/components/student/WorkoutFeedback";
import { toast } from "sonner";

const StudentWorkout = () => {
  const navigate = useNavigate();
  type Exercise = {
    id: string;
    name: string;
    sets: number;
    reps: string;
    rest_time: number;
    notes: string;
    order_index: number;
  };

  type Workout = {
    id: string;
    title: string;
    description?: string | null;
    exercises: Exercise[];
  } | null;

  const [workout, setWorkout] = useState<Workout>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [workoutDuration, setWorkoutDuration] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTodayWorkout();
  }, []);

  const loadTodayWorkout = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      // Get student profile
      const { data: students } = await supabase
        .from("students")
        .select("id")
        .eq("email", user.email!)
        .single();

      if (!students) {
        toast.error("Perfil de aluno não encontrado");
        navigate("/student/dashboard");
        return;
      }

      // Get today's workout
      const { data: workouts, error } = await supabase
        .from("workouts")
        .select(`
          id,
          title,
          description,
          exercises (
            id,
            name,
            sets,
            reps,
            rest_time,
            notes,
            order_index
          )
        `)
        .eq("student_id", students.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;

      if (!workouts || workouts.length === 0) {
        toast.error("Nenhum treino disponível");
        navigate("/student/dashboard");
        return;
      }

  const workoutData = workouts[0] as unknown as { id: string; title: string; description?: string | null; exercises?: unknown[] };
      const rawExercises = workoutData.exercises ?? [];
      const rawList = rawExercises as Array<Record<string, unknown>>;
      const exercises = rawList
        .map((e) => ({
          id: String(e['id']),
          name: String(e['name']),
          sets: Number(e['sets']),
          reps: String(e['reps']),
          rest_time: e['rest_time'] == null ? 0 : Number(e['rest_time']),
          notes: e['notes'] == null ? "" : String(e['notes']),
          order_index: Number(e['order_index']),
        }))
        .sort((a, b) => a.order_index - b.order_index) as Exercise[];

      setWorkout({
        id: workoutData.id,
        title: workoutData.title,
        description: workoutData.description ?? null,
        exercises,
      });
    } catch (error: unknown) {
      console.error("Error loading workout:", error);
      toast.error("Erro ao carregar treino");
      navigate("/student/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleWorkoutComplete = (duration: number, difficulty: number) => {
    setWorkoutDuration(duration);
    setShowFeedback(true);
  };

  const handleFeedbackSubmit = async (difficulty: number, notes: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: students } = await supabase
        .from("students")
        .select("id")
        .eq("email", user.email!)
        .single();

      if (!students) return;

      const { error } = await supabase.from("workout_logs").insert({
        student_id: students.id,
        workout_id: workout.id,
        duration_minutes: workoutDuration,
        difficulty_rating: difficulty,
        notes,
      });

      if (error) throw error;

      toast.success("Treino registrado com sucesso! 🎉");
      navigate("/student/dashboard");
    } catch (error: unknown) {
      console.error("Error saving workout log:", error);
      toast.error("Erro ao registrar treino");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse-glow">Carregando treino...</div>
      </div>
    );
  }

  if (!workout) {
    return null;
  }

  if (showFeedback) {
    return (
      <WorkoutFeedback
        duration={workoutDuration}
        onSubmit={handleFeedbackSubmit}
      />
    );
  }

  return (
    <WorkoutExecution
      workout={workout}
      onComplete={handleWorkoutComplete}
      onCancel={() => navigate("/student/dashboard")}
    />
  );
};

export default StudentWorkout;
