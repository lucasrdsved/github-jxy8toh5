import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Check, Play, Pause, SkipForward, X } from "lucide-react";
import { toast } from "sonner";

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest_time: number;
  notes: string;
}

interface WorkoutExecutionProps {
  workout: {
    id: string;
    title: string;
    exercises: Exercise[];
  };
  onComplete: (duration: number, difficulty: number) => void;
  onCancel: () => void;
}

export const WorkoutExecution = ({ workout, onComplete, onCancel }: WorkoutExecutionProps) => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSets, setCompletedSets] = useState<boolean[]>([]);
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [startTime] = useState(Date.now());

  const currentExercise = workout.exercises[currentExerciseIndex];
  const totalExercises = workout.exercises.length;
  const progress = ((currentExerciseIndex * currentExercise.sets + currentSet - 1) / 
    (totalExercises * currentExercise.sets)) * 100;

  // Optimization: Split timer logic into ticking and completion check
  // This prevents the interval from being recreated on every tick while maintaining correctness
  useEffect(() => {
    if (timerRunning) {
      const timer = setInterval(() => {
        setRestTimeLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timerRunning]);

  // Handle timer completion in a separate effect
  useEffect(() => {
    if (timerRunning && restTimeLeft === 0) {
      setTimerRunning(false);
      setIsResting(false);
      toast.success("Descanso finalizado! Próxima série");
    }
  }, [restTimeLeft, timerRunning]);

  const completeSet = () => {
    const newCompleted = [...completedSets];
    newCompleted[currentSet - 1] = true;
    setCompletedSets(newCompleted);

    if (currentSet < currentExercise.sets) {
      setCurrentSet(currentSet + 1);
      startRest();
    } else {
      nextExercise();
    }
  };

  const startRest = () => {
    setIsResting(true);
    setRestTimeLeft(currentExercise.rest_time);
    setTimerRunning(true);
  };

  const skipRest = () => {
    setTimerRunning(false);
    setIsResting(false);
    setRestTimeLeft(0);
  };

  const nextExercise = () => {
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setCurrentSet(1);
      setCompletedSets([]);
      setIsResting(false);
      setRestTimeLeft(0);
      toast.success("Próximo exercício!");
    } else {
      finishWorkout();
    }
  };

  const finishWorkout = () => {
    const duration = Math.floor((Date.now() - startTime) / 1000 / 60);
    onComplete(duration, 3);
  };

  return (
    <div className="min-h-screen bg-gradient-dark p-4 animate-fade-in">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{workout.title}</h1>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Progress */}
        <Card className="p-6 glass border-border">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progresso do Treino</span>
              <span className="font-bold">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Exercício {currentExerciseIndex + 1} de {totalExercises}</span>
              <span>Série {currentSet} de {currentExercise.sets}</span>
            </div>
          </div>
        </Card>

        {/* Current Exercise */}
        {!isResting ? (
          <Card className="p-8 glass border-border animate-scale-in">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-gradient-energy mx-auto flex items-center justify-center animate-pulse-glow">
                <Play className="w-10 h-10 text-primary-foreground" />
              </div>
              
              <div>
                <h2 className="text-3xl font-bold mb-2">{currentExercise.name}</h2>
                <div className="flex items-center justify-center gap-6 text-lg">
                  <span className="text-muted-foreground">
                    Série <span className="text-primary font-bold">{currentSet}/{currentExercise.sets}</span>
                  </span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">
                    <span className="text-primary font-bold">{currentExercise.reps}</span> repetições
                  </span>
                </div>
              </div>

              {currentExercise.notes && (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">{currentExercise.notes}</p>
                </div>
              )}

              {/* Sets indicators */}
              <div className="flex justify-center gap-3">
                {Array.from({ length: currentExercise.sets }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      completedSets[i]
                        ? "bg-success border-success text-success-foreground"
                        : i + 1 === currentSet
                        ? "bg-primary border-primary text-primary-foreground animate-pulse"
                        : "bg-muted border-border"
                    }`}
                  >
                    {completedSets[i] ? (
                      <Check className="w-6 h-6" />
                    ) : (
                      <span className="font-bold">{i + 1}</span>
                    )}
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="w-full text-lg py-6"
                onClick={completeSet}
              >
                <Check className="w-5 h-5 mr-2" />
                Concluir Série
              </Button>
            </div>
          </Card>
        ) : (
          /* Rest Timer */
          <Card className="p-8 glass border-border animate-scale-in">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-gradient-power mx-auto flex items-center justify-center">
                <Pause className="w-10 h-10 text-secondary-foreground" />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold mb-2">Descanso</h2>
                <div className="text-6xl font-bold text-primary mb-4">
                  {Math.floor(restTimeLeft / 60)}:{String(restTimeLeft % 60).padStart(2, '0')}
                </div>
                <p className="text-muted-foreground">
                  Próximo: {currentExercise.name} - Série {currentSet}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  onClick={() => setTimerRunning(!timerRunning)}
                >
                  {timerRunning ? <Pause className="w-5 h-5 mr-2" /> : <Play className="w-5 h-5 mr-2" />}
                  {timerRunning ? "Pausar" : "Retomar"}
                </Button>
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={skipRest}
                >
                  <SkipForward className="w-5 h-5 mr-2" />
                  Pular
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
