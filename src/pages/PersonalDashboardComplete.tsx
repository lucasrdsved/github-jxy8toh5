import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, TrendingUp, Calendar, LogOut, Dumbbell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AddStudentDialog } from "@/components/personal/AddStudentDialog";
import { CreateWorkoutDialog } from "@/components/personal/CreateWorkoutDialog";
import { ExerciseLibrary } from "@/components/personal/ExerciseLibrary";
import { WorkoutTemplates } from "@/components/personal/WorkoutTemplates";
import { ChatPanel } from "@/components/shared/ChatPanel";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PersonalDashboardComplete = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  type Student = { id: string; name: string; email?: string; goal?: string; weight?: number; height?: number };
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState({
    activeStudents: 0,
    totalWorkouts: 0,
    completedWorkouts: 0,
  });

  useEffect(() => {
    checkAuth();
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuth = async () => {
    try {
      // Check for mock session
      const mockUserStr = localStorage.getItem('mockUser');
      if (mockUserStr) {
        const mockUser = JSON.parse(mockUserStr);
        if (mockUser.type === 'personal') {
          setUserName(mockUser.name || "Personal Teste");
          setLoading(false);
          return;
        } else {
          navigate("/student/dashboard");
          return;
        }
      }

      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      const userType = user.user_metadata?.user_type;
      if (userType !== "personal") {
        navigate("/student/dashboard");
        return;
      }

      setUserName(user.user_metadata?.name || user.email?.split("@")[0] || "Personal");
    } catch (error) {
      console.error("Auth error:", error);
      navigate("/auth");
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load students
      const { data: studentsData, error: studentsError } = await supabase
        .from("students")
        .select("*")
        .eq("personal_id", user.id)
        .order("created_at", { ascending: false });

      if (studentsError) throw studentsError;
      setStudents(studentsData || []);

      // Load stats
      const { data: workoutsData } = await supabase
        .from("workouts")
        .select("id")
        .eq("personal_id", user.id);

      const { data: logsData } = await supabase
        .from("workout_logs")
        .select("id")
        .in("workout_id", (workoutsData || []).map(w => w.id));

      setStats({
        activeStudents: studentsData?.length || 0,
        totalWorkouts: workoutsData?.length || 0,
        completedWorkouts: logsData?.length || 0,
      });
    } catch (error: unknown) {
        console.error("Error loading data:", error);
      toast.error("Erro ao carregar dados");
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Logout realizado com sucesso!");
      navigate("/auth");
    } catch (error) {
      toast.error("Erro ao fazer logout");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse-glow">
          <Dumbbell className="w-12 h-12 text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Olá, {userName}! 💪</h1>
            <p className="text-sm text-muted-foreground">Personal Trainer Dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 glass border-border hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-3xl font-bold">{stats.activeStudents}</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Alunos Ativos</h3>
          </Card>

          <Card className="p-6 glass border-border hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold">{stats.totalWorkouts}</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Treinos Criados</h3>
          </Card>

          <Card className="p-6 glass border-border hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-calm flex items-center justify-center">
                <Calendar className="w-6 h-6 text-foreground" />
              </div>
              <span className="text-3xl font-bold">{stats.completedWorkouts}</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Treinos Concluídos</h3>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="students">Alunos</TabsTrigger>
            <TabsTrigger value="exercises">Exercícios</TabsTrigger>
            <TabsTrigger value="templates">Modelos</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="flex gap-4">
              <AddStudentDialog onStudentAdded={loadData} />
              <CreateWorkoutDialog students={students} onWorkoutCreated={loadData} />
            </div>

            <Card className="p-6 glass border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Meus Alunos</h2>
          </div>
          
          {students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
              <p className="text-lg text-muted-foreground mb-2">Nenhum aluno cadastrado ainda</p>
              <p className="text-sm text-muted-foreground mb-6">
                Comece adicionando seu primeiro aluno para iniciar o acompanhamento
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student) => (
                <Card key={student.id} className="p-4 hover-lift cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold">{student.name}</h3>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                    </div>
                  </div>
                  {student.goal && (
                    <p className="text-sm text-muted-foreground mt-2">
                      <span className="font-medium">Objetivo:</span> {student.goal}
                    </p>
                  )}
                  <div className="flex gap-2 mt-4 text-xs">
                    {student.weight && (
                      <span className="px-2 py-1 rounded bg-muted">{student.weight}kg</span>
                    )}
                    {student.height && (
                      <span className="px-2 py-1 rounded bg-muted">{student.height}m</span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
          </TabsContent>

          <TabsContent value="students">
            <Card className="p-6 glass border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Gerenciar Alunos</h2>
                <AddStudentDialog onStudentAdded={loadData} />
              </div>
              
              {students.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
                  <p className="text-lg text-muted-foreground mb-2">Nenhum aluno cadastrado ainda</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Comece adicionando seu primeiro aluno para iniciar o acompanhamento
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {students.map((student) => (
                    <Card key={student.id} className="p-4 hover-lift cursor-pointer">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                      {student.goal && (
                        <p className="text-sm text-muted-foreground mt-2">
                          <span className="font-medium">Objetivo:</span> {student.goal}
                        </p>
                      )}
                      <div className="flex gap-2 mt-4 text-xs">
                        {student.weight && (
                          <span className="px-2 py-1 rounded bg-muted">{student.weight}kg</span>
                        )}
                        {student.height && (
                          <span className="px-2 py-1 rounded bg-muted">{student.height}m</span>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="exercises">
            <ExerciseLibrary />
          </TabsContent>

          <TabsContent value="templates">
            <WorkoutTemplates />
          </TabsContent>

          <TabsContent value="chat">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {students.slice(0, 2).map((student) => (
                <div key={student.id}>
                  <h3 className="font-bold mb-4">Chat com {student.name}</h3>
                  <ChatPanel partnerName={student.name} partnerType="student" />
                </div>
              ))}
              {students.length === 0 && (
                <div className="col-span-2 text-center py-12">
                  <p className="text-muted-foreground">Cadastre alunos para iniciar conversas</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default PersonalDashboardComplete;
