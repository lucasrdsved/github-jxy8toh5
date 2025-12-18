import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkoutTimerProps {
  duration?: number; // Duração em segundos
  onComplete?: () => void;
  className?: string;
}

export const WorkoutTimer = ({ 
  duration = 60, 
  onComplete,
  className 
}: WorkoutTimerProps) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      setIsRunning(false);
      setIsCompleted(true);
      onComplete?.();
      
      // Vibrar quando terminar (se disponível)
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    }
  }, [timeLeft, onComplete]);

  const startTimer = () => {
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsCompleted(false);
    setTimeLeft(duration);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = ((duration - timeLeft) / duration) * 100;

  return (
    <Card className={cn("p-6 relative overflow-hidden", className)}>
      {/* Barra de progresso */}
      <div 
        className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-300" 
        style={{ width: `${progress}%` }} 
      />

      <div className="text-center">
        <div className="text-4xl font-bold mb-4">
          {formatTime(timeLeft)}
        </div>

        <div className="flex justify-center gap-2">
          {!isCompleted ? (
            <>
              <Button
                variant={isRunning ? "outline" : "default"}
                size="icon"
                onClick={isRunning ? pauseTimer : startTimer}
              >
                {isRunning ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={resetTimer}
                disabled={timeLeft === duration}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button
              variant="default"
              className="gap-2"
              onClick={resetTimer}
            >
              <Check className="h-4 w-4" />
              Concluído
            </Button>
          )}
        </div>

        {!isCompleted && (
          <p className="text-sm text-muted-foreground mt-2">
            {isRunning ? 'Descansando...' : 'Pronto para começar'}
          </p>
        )}
      </div>
    </Card>
  );
};