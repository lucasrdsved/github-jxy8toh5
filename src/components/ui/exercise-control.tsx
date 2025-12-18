import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { WorkoutTimer } from '@/components/ui/workout-timer';
import { MinusCircle, PlusCircle, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExerciseControlProps {
  exercise: {
    name: string;
    sets: number;
    reps: number;
    rest: number; // Tempo de descanso em segundos
  };
  onComplete: () => void;
  className?: string;
}

export const ExerciseControl = ({
  exercise,
  onComplete,
  className
}: ExerciseControlProps) => {
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [completedSets, setCompletedSets] = useState<number[]>([]);

  const handleSetComplete = (weight?: number) => {
    setCompletedSets([...completedSets, weight || 0]);
    
    if (currentSet < exercise.sets) {
      setIsResting(true);
    } else {
      onComplete();
    }
  };

  const handleRestComplete = () => {
    setIsResting(false);
    setCurrentSet(currentSet + 1);
  };

  return (
    <Card className={cn("p-6", className)}>
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2">{exercise.name}</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{exercise.sets} séries</span>
          <ChevronRight className="w-4 h-4" />
          <span>{exercise.reps} repetições</span>
        </div>
      </div>

      {!isResting ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Série {currentSet}/{exercise.sets}</h4>
              <p className="text-sm text-muted-foreground">{exercise.reps} repetições</p>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-medium">Carga (kg):</span>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => {
                    const weight = window.prompt('Digite a carga em kg:');
                    if (weight) {
                      handleSetComplete(Number(weight));
                    }
                  }}
                >
                  <PlusCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: exercise.sets }).map((_, index) => (
              <div 
                key={index}
                className={cn(
                  "h-2 rounded-full",
                  index + 1 === currentSet 
                    ? "bg-primary animate-pulse" 
                    : index + 1 < currentSet 
                    ? "bg-primary" 
                    : "bg-muted"
                )}
              />
            ))}
          </div>

          <Button 
            className="w-full gap-2" 
            onClick={() => handleSetComplete()}
          >
            <Check className="w-4 h-4" />
            Concluir Série
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-medium">Descanso</h4>
            <p className="text-sm text-muted-foreground">
              Próxima série: {currentSet + 1}/{exercise.sets}
            </p>
          </div>

          <WorkoutTimer
            duration={exercise.rest}
            onComplete={handleRestComplete}
            className="border-none shadow-none p-0"
          />
        </div>
      )}

      {completedSets.length > 0 && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-medium mb-2">Séries Concluídas</h4>
          <div className="grid grid-cols-4 gap-2">
            {completedSets.map((weight, index) => (
              <div key={index} className="text-center">
                <div className="bg-muted rounded-md p-2">
                  <span className="font-medium">{weight}</span>
                  <span className="text-xs text-muted-foreground">kg</span>
                </div>
                <span className="text-xs text-muted-foreground">Série {index + 1}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};