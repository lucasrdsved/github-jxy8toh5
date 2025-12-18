import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, TrendingUp, LogOut, Play, Dumbbell, Flame, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ProgressCharts } from "@/components/student/ProgressCharts";
import { MeasurementsTracker } from "@/components/student/MeasurementsTracker";
import { ChatPanel } from "@/components/shared/ChatPanel";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { PhotoUpload } from "@/components/shared/PhotoUpload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const StudentDashboardComplete = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<{ id: string; title?: string } | null>(null);
  const [stats, setStats] = useState({
    weekWorkouts: 0,
    streak: 0,
    totalWorkouts: 0,
    avgDifficulty: 0,
  });
  const [workoutFrequency, setWorkoutFrequency] = useState<Array<{ day: string; count: number }>>([]);
  const [difficultyTrend, setDifficultyTrend] = useState<Array<{ date: string; difficulty: number }>>([]);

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
        if (mockUser.type !== 'personal') {
          setUserName(mockUser.name || "Aluno Teste");
          setLoading(false);
          return;
        } else {
          navigate("/personal/dashboard");
          return;
        }
      }

      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      const userType = user.user_metadata?.user_type;
      if (userType === "personal") {
        navigate("/personal/dashboard");
        return;
      }

      setUserName(user.user_metadata?.name || user.email?.split("@")[0] || "Aluno");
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

      const { data: students } = await supabase
        .from("students")
        .select("id")
        .eq("email", user.email!)
        .single();

      if (!students) return;

      // Load today's workout
      const { data: workouts } = await supabase
        .from("workouts")
        .select(`
          id,
          title,
          description,
          exercises:exercises(count)
        `)
        .eq("student_id", students.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (workouts && workouts.length > 0) {
        setTodayWorkout(workouts[0]);
      }

      // Load stats
      const { data: logs } = await supabase
        .from("workout_logs")
        .select("*")
        .eq("student_id", students.id)
        .order("completed_at", { ascending: false });

      if (logs) {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekLogs = logs.filter(
          (log) => new Date(log.completed_at) >= weekAgo
        );

        // Calculate streak
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let i = 0; i < 30; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(checkDate.getDate() - i);
          const hasWorkout = logs.some((log) => {
            const logDate = new Date(log.completed_at);
            logDate.setHours(0, 0, 0, 0);
            return logDate.getTime() === checkDate.getTime();
          });
          if (hasWorkout) streak++;
          else break;
        }

        const avgDiff = logs.length > 0
          ? logs.reduce((sum, log) => sum + (log.difficulty_rating || 0), 0) / logs.length
          : 0;

        setStats({
          weekWorkouts: weekLogs.length,
          streak,
          totalWorkouts: logs.length,
          avgDifficulty: Math.round(avgDiff * 10) / 10,
        });

        // Prepare chart data
        const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
        const frequency = days.map((day, index) => ({
          day,
          count: weekLogs.filter((log) => new Date(log.completed_at).getDay() === index).length,
        }));
        setWorkoutFrequency(frequency);

        const recentLogs = logs.slice(0, 7).reverse();
        const trend = recentLogs.map((log) => ({
          date: new Date(log.completed_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
          difficulty: log.difficulty_rating,
        }));
        setDifficultyTrend(trend);
      }
    } catch (error: unknown) {
      console.error("Error loading data:", error);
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

  const currentDate = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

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
            <h1 className="text-2xl font-bold">Olá, {userName}! 🔥</h1>
            <p className="text-sm text-muted-foreground capitalize">{currentDate}</p>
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
        <Card className="p-8 glass border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-energy opacity-10 blur-3xl rounded-full"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center animate-pulse-glow">
                <Flame className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Treino do Dia</h2>
                <h3 className="text-2xl font-bold">{todayWorkout?.title || "Em breve!"}</h3>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mt-6">
              <div className="space-y-2">
                {todayWorkout ? (
                  <>
                    <p className="text-muted-foreground">
                      Exercícios preparados para você
                    </p>
                    <div className="flex gap-2 items-center text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>Tempo estimado: 45-60 min</span>
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground">
                    Seu personal trainer ainda não criou um treino para você.
                  </p>
                )}
              </div>
              
              <Button 
                disabled={!todayWorkout} 
                className="gap-2 bg-gradient-energy hover:opacity-90"
                onClick={() => navigate("/student/workout/execute")}
              >
                <Play className="w-5 h-5" />
                Iniciar Treino
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center mb-3">
                <Calendar className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">{stats.weekWorkouts}</span>
              <span className="text-xs text-muted-foreground">Treinos na Semana</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center mb-3">
                <Flame className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">{stats.streak}</span>
              <span className="text-xs text-muted-foreground">Sequência (dias)</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-calm flex items-center justify-center mb-3">
                <Dumbbell className="w-6 h-6 text-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">{stats.totalWorkouts}</span>
              <span className="text-xs text-muted-foreground">Treinos Totais</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center mb-3">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">{stats.avgDifficulty}</span>
              <span className="text-xs text-muted-foreground">Dificuldade Média</span>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="progress">Progresso</TabsTrigger>
            <TabsTrigger value="measurements">Medidas</TabsTrigger>
            <TabsTrigger value="photos">Fotos</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <ProgressCharts 
              workoutFrequency={workoutFrequency}
              difficultyTrend={difficultyTrend}
            />
          </TabsContent>

          <TabsContent value="progress">
            <ProgressCharts 
              workoutFrequency={workoutFrequency}
              difficultyTrend={difficultyTrend}
            />
          </TabsContent>

          <TabsContent value="measurements">
            <MeasurementsTracker />
          </TabsContent>

          <TabsContent value="photos">
            <PhotoUpload />
          </TabsContent>

          <TabsContent value="chat">
            <div className="max-w-2xl mx-auto">
              <h3 className="font-bold mb-4">Chat com seu Personal Trainer</h3>
              <ChatPanel partnerName="Carlos Silva" partnerType="personal" />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default StudentDashboardComplete;
