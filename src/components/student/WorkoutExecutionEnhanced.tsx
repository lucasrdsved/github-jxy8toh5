import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Play, Pause, SkipForward, Check, Clock, Dumbbell, Star } from "lucide-react";
import { mockExercises } from "@/lib/mockData";

const mockWorkout = {
  id: "1",
  title: "Peito e Tríceps",
  exercises: [
    { exerciseId: "1", sets: 4, reps: "8-12", rest: 90, weight: "80kg", completed: false },
    { exerciseId: "5", sets: 3, reps: "10-15", rest: 60, weight: "15kg", completed: false }
  ]
};

export const WorkoutExecutionEnhanced = () => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restTime, setRestTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [feedback, setFeedback] = useState({ difficulty: 0, notes: "" });
  const [showFeedback, setShowFeedback] = useState(false);

  const currentExercise = mockWorkout.exercises[currentExerciseIndex];
  const exerciseData = mockExercises.find(ex => ex.id === currentExercise?.exerciseId);
  const totalSets = mockWorkout.exercises.reduce((sum, ex) => sum + ex.sets, 0);
  const completedSets = mockWorkout.exercises.slice(0, currentExerciseIndex).reduce((sum, ex) => sum + ex.sets, 0) + (currentSet - 1);
  const progress = (completedSets / totalSets) * 100;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && restTime > 0) {
      interval = setInterval(() => {
        setRestTime(time => {
          if (time <= 1) {
            setIsActive(false);
            setIsResting(false);
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, restTime]);

  const startRest = () => {
    setRestTime(currentExercise.rest);
    setIsResting(true);
    setIsActive(true);
  };

  const completeSet = () => {
    if (currentSet < currentExercise.sets) {
      setCurrentSet(prev => prev + 1);
      startRest();
    } else {
      // Exercise completed
      if (currentExerciseIndex < mockWorkout.exercises.length - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        setIsResting(false);
        setIsActive(false);
      } else {
        // Workout completed
        setWorkoutCompleted(true);
        setShowFeedback(true);
      }
    }
  };

  const skipRest = () => {
    setIsActive(false);
    setIsResting(false);
    setRestTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const submitFeedback = () => {
    // Mock submit feedback
    setShowFeedback(false);
    // Navigate back to dashboard
  };

  if (workoutCompleted && !showFeedback) {
    return (
      <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-gradient-energy flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Parabéns! 🎉</h2>
          <p className="text-muted-foreground mb-6">
            Você completou o treino "{mockWorkout.title}"
          </p>
          <Button className="w-full">Voltar ao Dashboard</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold">{mockWorkout.title}</h1>
            <Badge variant="secondary">
              {currentExerciseIndex + 1}/{mockWorkout.exercises.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isResting ? (
          <Card className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-power flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-secondary-foreground" />
            </div>
            <h2 className="text-3xl font-bold mb-2">{formatTime(restTime)}</h2>
            <p className="text-muted-foreground mb-6">Tempo de descanso</p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={skipRest}>
                <SkipForward className="w-4 h-4 mr-2" />
                Pular Descanso
              </Button>
              <Button onClick={() => setIsActive(!isActive)}>
                {isActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                {isActive ? "Pausar" : "Continuar"}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-energy flex items-center justify-center">
                  <Dumbbell className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{exerciseData?.name}</h2>
                  <Badge variant="secondary">{exerciseData?.category}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{currentSet}</div>
                  <div className="text-sm text-muted-foreground">Série Atual</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary">{currentExercise.sets}</div>
                  <div className="text-sm text-muted-foreground">Total de Séries</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">{currentExercise.reps}</div>
                  <div className="text-sm text-muted-foreground">Repetições</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-medium mb-2">Instruções:</h3>
                  <p className="text-sm text-muted-foreground">
                    {exerciseData?.instructions}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Badge variant="outline">Peso: {currentExercise.weight}</Badge>
                  <Badge variant="outline">Descanso: {currentExercise.rest}s</Badge>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" className="flex-1">
                Ver Demonstração
              </Button>
              <Button onClick={completeSet} className="flex-1 gap-2">
                <Check className="w-4 h-4" />
                Série Completa
              </Button>
            </div>

            {/* Muscle Groups */}
            <Card className="p-4">
              <h3 className="font-medium mb-3">Músculos Trabalhados:</h3>
              <div className="flex flex-wrap gap-2">
                {exerciseData?.muscleGroups.map((muscle) => (
                  <Badge key={muscle} variant="outline" className="text-xs">
                    {muscle}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        )}
      </main>

      {/* Feedback Dialog */}
      <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Como foi o treino?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Dificuldade:</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Button
                    key={star}
                    variant="ghost"
                    size="icon"
                    onClick={() => setFeedback(prev => ({ ...prev, difficulty: star }))}
                  >
                    <Star 
                      className={`w-6 h-6 ${
                        star <= feedback.difficulty 
                          ? 'fill-yellow-400 text-yellow-400' 
                          : 'text-muted-foreground'
                      }`} 
                    />
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Observações:</label>
              <Textarea
                placeholder="Como se sentiu durante o treino?"
                value={feedback.notes}
                onChange={(e) => setFeedback(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
            <Button onClick={submitFeedback} className="w-full">
              Enviar Feedback
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};