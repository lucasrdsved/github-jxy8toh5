import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Plus, TrendingUp, Scale, Activity, Loader2 } from "lucide-react";
import { useMeasurements, Measurement } from "@/hooks/use-measurements";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const MeasurementsTracker = () => {
  const [studentId, setStudentId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [newMeasurement, setNewMeasurement] = useState({
    weight: "",
    bodyFat: "",
    muscle: "",
    chest: "",
    waist: "",
    hip: "",
  });

  useEffect(() => {
    const getStudentId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: student } = await supabase
          .from("students")
          .select("id")
          .eq("email", user.email!)
          .maybeSingle();
        
        if (student) {
          setStudentId(student.id);
        }
      }
    };
    getStudentId();
  }, []);

  const { measurements, isLoading, addMeasurement, loadMeasurements } = useMeasurements(studentId || "");

  useEffect(() => {
    if (studentId) {
      loadMeasurements();
    }
  }, [studentId]);

  const handleSaveMeasurement = async () => {
    if (!studentId) {
      toast.error("Você precisa estar cadastrado como aluno");
      return;
    }

    setIsSaving(true);
    try {
      await addMeasurement({
        student_id: studentId,
        date: new Date().toISOString().split('T')[0],
        weight: newMeasurement.weight ? parseFloat(newMeasurement.weight) : null,
        body_fat: newMeasurement.bodyFat ? parseFloat(newMeasurement.bodyFat) : null,
        chest: newMeasurement.chest ? parseFloat(newMeasurement.chest) : null,
        waist: newMeasurement.waist ? parseFloat(newMeasurement.waist) : null,
        hip: newMeasurement.hip ? parseFloat(newMeasurement.hip) : null,
        height: null,
        arm_left: null,
        arm_right: null,
        thigh_left: null,
        thigh_right: null,
        calf_left: null,
        calf_right: null,
        notes: null,
        photos: null,
      });
      setNewMeasurement({ weight: "", bodyFat: "", muscle: "", chest: "", waist: "", hip: "" });
      setIsOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  // Convert measurements for charts
  const chartData = measurements
    .slice()
    .reverse()
    .map((m: Measurement) => ({
      date: new Date(m.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      weight: m.weight,
      bodyFat: m.body_fat,
      chest: m.chest,
      waist: m.waist,
    }));

  const latestMeasurement = measurements[0];
  const previousMeasurement = measurements[1];

  const getChange = (current: number | null, previous: number | null) => {
    if (!current || !previous) return null;
    const change = current - previous;
    return {
      value: Math.abs(change).toFixed(1),
      isPositive: change > 0,
      isNegative: change < 0
    };
  };

  const weightChange = previousMeasurement ? getChange(latestMeasurement?.weight, previousMeasurement?.weight) : null;
  const bodyFatChange = previousMeasurement ? getChange(latestMeasurement?.body_fat, previousMeasurement?.body_fat) : null;
  const waistChange = previousMeasurement ? getChange(latestMeasurement?.waist, previousMeasurement?.waist) : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Medidas Corporais</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Nova Medição
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Medidas</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={newMeasurement.weight}
                    onChange={(e) => setNewMeasurement(prev => ({ ...prev, weight: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="bodyFat">Gordura Corporal (%)</Label>
                  <Input
                    id="bodyFat"
                    type="number"
                    step="0.1"
                    value={newMeasurement.bodyFat}
                    onChange={(e) => setNewMeasurement(prev => ({ ...prev, bodyFat: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="chest">Peitoral (cm)</Label>
                  <Input
                    id="chest"
                    type="number"
                    step="0.1"
                    value={newMeasurement.chest}
                    onChange={(e) => setNewMeasurement(prev => ({ ...prev, chest: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="waist">Cintura (cm)</Label>
                  <Input
                    id="waist"
                    type="number"
                    step="0.1"
                    value={newMeasurement.waist}
                    onChange={(e) => setNewMeasurement(prev => ({ ...prev, waist: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="hip">Quadril (cm)</Label>
                  <Input
                    id="hip"
                    type="number"
                    step="0.1"
                    value={newMeasurement.hip}
                    onChange={(e) => setNewMeasurement(prev => ({ ...prev, hip: e.target.value }))}
                  />
                </div>
              </div>
              <Button className="w-full" onClick={handleSaveMeasurement} disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Salvar Medidas
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {measurements.length === 0 ? (
        <Card className="p-12 text-center">
          <Scale className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma medida registrada</h3>
          <p className="text-muted-foreground mb-4">Comece a registrar suas medidas para acompanhar sua evolução</p>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Registrar Primeira Medida
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Scale className="w-6 h-6 text-blue-500" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{latestMeasurement?.weight || "-"}kg</div>
                  {weightChange && (
                    <div className={`text-sm flex items-center gap-1 justify-end ${
                      weightChange.isPositive ? 'text-yellow-500' : weightChange.isNegative ? 'text-green-500' : 'text-muted-foreground'
                    }`}>
                      <TrendingUp className={`w-3 h-3 ${weightChange.isNegative ? 'rotate-180' : ''}`} />
                      {weightChange.value}kg
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-medium text-muted-foreground">Peso</h3>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-red-500" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{latestMeasurement?.body_fat || "-"}%</div>
                  {bodyFatChange && (
                    <div className={`text-sm flex items-center gap-1 justify-end ${
                      bodyFatChange.isNegative ? 'text-green-500' : bodyFatChange.isPositive ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      <TrendingUp className={`w-3 h-3 ${bodyFatChange.isNegative ? 'rotate-180' : ''}`} />
                      {bodyFatChange.value}%
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-medium text-muted-foreground">Gordura Corporal</h3>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{latestMeasurement?.waist || "-"}cm</div>
                  {waistChange && (
                    <div className={`text-sm flex items-center gap-1 justify-end ${
                      waistChange.isNegative ? 'text-green-500' : waistChange.isPositive ? 'text-yellow-500' : 'text-muted-foreground'
                    }`}>
                      <TrendingUp className={`w-3 h-3 ${waistChange.isNegative ? 'rotate-180' : ''}`} />
                      {waistChange.value}cm
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-medium text-muted-foreground">Cintura</h3>
            </Card>
          </div>

          {chartData.length > 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-bold mb-4">Evolução do Peso</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }} 
                    />
                    <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold mb-4">Composição Corporal</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }} 
                    />
                    <Line type="monotone" dataKey="bodyFat" stroke="#ef4444" strokeWidth={2} name="Gordura %" />
                    <Line type="monotone" dataKey="waist" stroke="#22c55e" strokeWidth={2} name="Cintura cm" />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
};
