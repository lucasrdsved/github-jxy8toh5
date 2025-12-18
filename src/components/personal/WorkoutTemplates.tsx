import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Copy, Edit, Trash2, Clock, Dumbbell } from "lucide-react";
import { mockWorkoutTemplates, mockExercises } from "@/lib/mockData";

export const WorkoutTemplates = () => {
  type TemplateExercise = { exerciseId: string; sets: number; reps: string; rest: number; weight?: string };
  type WorkoutTemplate = { id: string; name: string; category: string; duration: number; exercises: TemplateExercise[] };

  const [templates] = useState<WorkoutTemplate[]>(mockWorkoutTemplates as WorkoutTemplate[]);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);

  const getExerciseName = (exerciseId: string) => {
    return mockExercises.find(ex => ex.id === exerciseId)?.name || "Exercício";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Modelos de Treino</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Modelo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Criar Modelo de Treino</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nome do Treino</Label>
                  <Input id="name" placeholder="Ex: Peito e Tríceps" />
                </div>
                <div>
                  <Label htmlFor="category">Categoria</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hipertrofia">Hipertrofia</SelectItem>
                      <SelectItem value="forca">Força</SelectItem>
                      <SelectItem value="resistencia">Resistência</SelectItem>
                      <SelectItem value="funcional">Funcional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="duration">Duração Estimada (min)</Label>
                <Input id="duration" type="number" placeholder="60" />
              </div>
              <div className="space-y-3">
                <Label>Exercícios</Label>
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-5 gap-2 text-sm font-medium">
                    <span>Exercício</span>
                    <span>Séries</span>
                    <span>Repetições</span>
                    <span>Descanso</span>
                    <span>Peso</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Exercício" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockExercises.map(ex => (
                          <SelectItem key={ex.id} value={ex.id}>{ex.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input placeholder="4" />
                    <Input placeholder="8-12" />
                    <Input placeholder="90s" />
                    <Input placeholder="80kg" />
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Exercício
                  </Button>
                </div>
              </div>
              <Button className="w-full">Salvar Modelo</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <Card key={template.id} className="p-4 hover-lift">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold">{template.name}</h3>
                <Badge variant="secondary" className="mt-1">
                  {template.category}
                </Badge>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => setSelectedTemplate(template)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{template.duration} min</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Dumbbell className="w-4 h-4" />
                <span>{template.exercises.length} exercícios</span>
              </div>
            </div>

            <div className="space-y-2">
              {template.exercises.slice(0, 3).map((exercise: TemplateExercise, index: number) => (
                <div key={index} className="text-sm p-2 bg-muted rounded">
                  <div className="font-medium">{getExerciseName(exercise.exerciseId)}</div>
                  <div className="text-muted-foreground">
                    {exercise.sets}x {exercise.reps} - {exercise.weight}
                  </div>
                </div>
              ))}
              {template.exercises.length > 3 && (
                <div className="text-sm text-muted-foreground text-center">
                  +{template.exercises.length - 3} exercícios
                </div>
              )}
            </div>

            <Button variant="outline" className="w-full mt-4">
              Usar Modelo
            </Button>
          </Card>
        ))}
      </div>

      {selectedTemplate && (
        <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Editar: {selectedTemplate.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nome do Treino</Label>
                  <Input defaultValue={selectedTemplate.name} />
                </div>
                <div>
                  <Label>Categoria</Label>
                  <Select defaultValue={selectedTemplate.category.toLowerCase()}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hipertrofia">Hipertrofia</SelectItem>
                      <SelectItem value="forca">Força</SelectItem>
                      <SelectItem value="resistencia">Resistência</SelectItem>
                      <SelectItem value="funcional">Funcional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Duração Estimada (min)</Label>
                <Input defaultValue={selectedTemplate.duration} />
              </div>
              <div className="space-y-3">
                <Label>Exercícios</Label>
                {selectedTemplate.exercises.map((exercise: TemplateExercise, index: number) => (
                  <div key={index} className="grid grid-cols-6 gap-2 items-center p-2 border rounded">
                    <span className="text-sm font-medium">{getExerciseName(exercise.exerciseId)}</span>
                    <Input defaultValue={exercise.sets} />
                    <Input defaultValue={exercise.reps} />
                    <Input defaultValue={exercise.rest} />
                    <Input defaultValue={exercise.weight} />
                    <Button variant="ghost" size="icon">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                  Cancelar
                </Button>
                <Button>Salvar Alterações</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};