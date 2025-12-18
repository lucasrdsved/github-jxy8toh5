import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trophy, Star } from "lucide-react";

interface WorkoutFeedbackProps {
  duration: number;
  onSubmit: (difficulty: number, notes: string) => void;
}

export const WorkoutFeedback = ({ duration, onSubmit }: WorkoutFeedbackProps) => {
  const [difficulty, setDifficulty] = useState(3);
  const [notes, setNotes] = useState("");

  const difficulties = [
    { value: 1, label: "Muito Fácil", color: "text-success" },
    { value: 2, label: "Fácil", color: "text-success" },
    { value: 3, label: "Moderado", color: "text-warning" },
    { value: 4, label: "Difícil", color: "text-destructive" },
    { value: 5, label: "Muito Difícil", color: "text-destructive" },
  ];

  return (
    <div className="min-h-screen bg-gradient-dark flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-8 glass border-border animate-scale-in">
        <div className="text-center space-y-6">
          {/* Success Animation */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-energy mx-auto flex items-center justify-center animate-bounce">
              <Trophy className="w-12 h-12 text-primary-foreground" />
            </div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-energy mx-auto animate-ping opacity-20"></div>
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-2">Parabéns! 🎉</h1>
            <p className="text-muted-foreground">
              Você completou o treino em <span className="text-primary font-bold">{duration} minutos</span>
            </p>
          </div>

          {/* Difficulty Rating */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Como foi o treino?</label>
            <div className="flex justify-center gap-2">
              {difficulties.map((diff) => (
                <button
                  key={diff.value}
                  onClick={() => setDifficulty(diff.value)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all ${
                    difficulty === diff.value
                      ? "border-primary bg-primary/10 scale-110"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      difficulty >= diff.value ? diff.color : "text-muted-foreground"
                    }`}
                    fill={difficulty >= diff.value ? "currentColor" : "none"}
                  />
                  <span className="text-xs">{diff.value}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-center text-muted-foreground">
              {difficulties[difficulty - 1].label}
            </p>
          </div>

          {/* Notes */}
          <div className="space-y-2 text-left">
            <label className="text-sm font-medium">Observações (opcional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Como foi o treino? Alguma dificuldade ou sensação?"
              rows={4}
            />
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={() => onSubmit(difficulty, notes)}
          >
            Finalizar e Enviar Feedback
          </Button>
        </div>
      </Card>
    </div>
  );
};
