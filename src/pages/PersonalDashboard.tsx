import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, TrendingUp, Calendar, LogOut, Plus, Dumbbell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PersonalDashboard = () => {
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
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Olá, {userName}! 💪</h1>
            <p className="text-sm text-muted-foreground">Personal Trainer Dashboard</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 glass border-border hover-lift cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-energy flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-3xl font-bold">0</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Alunos Ativos</h3>
          </Card>

          <Card className="p-6 glass border-border hover-lift cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-power flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-3xl font-bold">0</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Treinos Criados</h3>
          </Card>

          <Card className="p-6 glass border-border hover-lift cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-calm flex items-center justify-center">
                <Calendar className="w-6 h-6 text-foreground" />
              </div>
              <span className="text-3xl font-bold">0</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Treinos Concluídos</h3>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-8 glass border-border hover-lift cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-energy flex items-center justify-center glow-primary">
                <Plus className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">Adicionar Aluno</h3>
                <p className="text-sm text-muted-foreground">Cadastre um novo aluno e comece o acompanhamento</p>
              </div>
            </div>
          </Card>

          <Card className="p-8 glass border-border hover-lift cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-power flex items-center justify-center glow-secondary">
                <Dumbbell className="w-8 h-8 text-secondary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">Criar Treino</h3>
                <p className="text-sm text-muted-foreground">Monte um treino personalizado para seus alunos</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Students List */}
        <Card className="p-6 glass border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Meus Alunos</h2>
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Aluno
            </Button>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
            <p className="text-lg text-muted-foreground mb-2">Nenhum aluno cadastrado ainda</p>
            <p className="text-sm text-muted-foreground mb-6">
              Comece adicionando seu primeiro aluno para iniciar o acompanhamento
            </p>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Adicionar Primeiro Aluno
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default PersonalDashboard;
