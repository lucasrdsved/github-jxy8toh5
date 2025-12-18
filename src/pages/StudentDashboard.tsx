import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, TrendingUp, LogOut, Play, Dumbbell, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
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

  const currentDate = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Olá, {userName}! 🔥</h1>
            <p className="text-sm text-muted-foreground capitalize">{currentDate}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Today's Workout - Hero Card */}
        <Card className="p-8 glass border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-energy opacity-10 blur-3xl rounded-full"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center animate-pulse-glow">
                <Flame className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Treino do Dia</h2>
                <h3 className="text-2xl font-bold">Em breve!</h3>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mt-6">
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  Seu personal trainer ainda não criou um treino para você.
                </p>
                <p className="text-sm text-muted-foreground">
                  Aguarde a criação do seu primeiro treino personalizado!
                </p>
              </div>
              
              <Button disabled className="gap-2 bg-gradient-energy hover:opacity-90">
                <Play className="w-5 h-5" />
                Iniciar Treino
              </Button>
            </div>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center mb-3">
                <Calendar className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">0</span>
              <span className="text-xs text-muted-foreground">Treinos na Semana</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center mb-3">
                <Flame className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">0</span>
              <span className="text-xs text-muted-foreground">Sequência (dias)</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-calm flex items-center justify-center mb-3">
                <Dumbbell className="w-6 h-6 text-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">0</span>
              <span className="text-xs text-muted-foreground">Treinos Totais</span>
            </div>
          </Card>

          <Card className="p-6 glass border-border">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center mb-3">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold mb-1">0%</span>
              <span className="text-xs text-muted-foreground">Progresso</span>
            </div>
          </Card>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 glass border-border hover-lift cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-power flex items-center justify-center">
                <Calendar className="w-7 h-7 text-secondary-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Histórico de Treinos</h3>
                <p className="text-sm text-muted-foreground">Veja todos os seus treinos anteriores</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 glass border-border hover-lift cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-energy flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Evolução</h3>
                <p className="text-sm text-muted-foreground">Acompanhe seu progresso e resultados</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
