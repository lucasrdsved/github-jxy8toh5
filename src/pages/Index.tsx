import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dumbbell, TrendingUp, Users, Zap, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    // Check for mock session in localStorage
    const mockUser = localStorage.getItem('mockUser');
    if (mockUser) {
      const userData = JSON.parse(mockUser);
      navigate(userData.type === "personal" ? "/personal/dashboard" : "/student/dashboard");
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const userType = session.user.user_metadata?.user_type || "student";
      navigate(userType === "personal" ? "/personal/dashboard" : "/student/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-4xl mx-auto mb-16 animate-slide-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-energy mb-6 glow-primary">
            <Dumbbell className="w-10 h-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-energy">
            Personal & Aluno
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Conectando personal trainers e alunos em uma experiência única de treino e evolução
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="gap-2 text-lg px-8 py-6 bg-gradient-energy hover:opacity-90"
              onClick={() => navigate("/auth")}
            >
              Começar Agora
              <ArrowRight className="w-5 h-5" />
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="gap-2 text-lg px-8 py-6"
              onClick={() => navigate("/auth")}
            >
              Fazer Login
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="p-8 glass border-border hover-lift cursor-pointer group animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-power flex items-center justify-center mb-6 glow-secondary">
              <Users className="w-8 h-8 text-secondary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Para Personal Trainers</h3>
            <p className="text-muted-foreground mb-4">
              Gerencie seus alunos, crie treinos personalizados e acompanhe a evolução de cada um em tempo real
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Dashboard completo</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Biblioteca de exercícios</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Chat direto com alunos</span>
              </li>
            </ul>
          </Card>

          <Card className="p-8 glass border-border hover-lift cursor-pointer group animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-energy flex items-center justify-center mb-6 glow-primary">
              <Dumbbell className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Para Alunos</h3>
            <p className="text-muted-foreground mb-4">
              Receba treinos personalizados, execute com interface animada e veja sua evolução em gráficos detalhados
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Treinos interativos</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Timer automático</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Modo offline</span>
              </li>
            </ul>
          </Card>

          <Card className="p-8 glass border-border hover-lift cursor-pointer group animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-calm flex items-center justify-center mb-6">
              <TrendingUp className="w-8 h-8 text-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Evolução em Tempo Real</h3>
            <p className="text-muted-foreground mb-4">
              Acompanhe progresso, frequência e resultados com gráficos visuais e feedbacks instantâneos
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Gráficos de progresso</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Histórico completo</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span>Notificações push</span>
              </li>
            </ul>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <Card className="p-12 glass border-border max-w-3xl mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-energy opacity-5"></div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Pronto para transformar seus treinos?
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Seja você personal trainer ou aluno, junte-se à plataforma que está revolucionando o acompanhamento fitness
              </p>
              <Button 
                size="lg" 
                className="gap-2 text-lg px-10 py-6 bg-gradient-energy hover:opacity-90"
                onClick={() => navigate("/auth")}
              >
                Criar Conta Grátis
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
