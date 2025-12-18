import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell, User, Mail, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"personal" | "student">("student");

  type SignUpForm = { email: string; password: string; name: string };
  type SignInForm = { email: string; password: string };

  const [signUpData, setSignUpData] = useState<SignUpForm>({
    email: "",
    password: "",
    name: "",
  });

  const [signInData, setSignInData] = useState<SignInForm>({
    email: "",
    password: "",
  });

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            name: signUpData.name,
            user_type: mode,
          },
        },
      });

      if (error) throw error;

      if (data?.user) {
        toast.success("Conta criada! Fazendo login...");
        setTimeout(() => {
          navigate(mode === "personal" ? "/personal/dashboard" : "/student/dashboard");
        }, 1000);
      }
    } catch (error: unknown) {
      const err = error as { message?: string } | undefined;
      toast.error(err?.message || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  const mockLogin = (type: "personal" | "student", email?: string) => {
    const name = type === "personal" ? "Personal Teste" : "Aluno Teste";
    localStorage.setItem(
      'mockUser',
      JSON.stringify({ type, email: email ?? `${type}@teste.com`, name })
    );
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Mock login for demo - não requer senha
      if (signInData.email === "aluno@teste.com" || signInData.email === "personal@teste.com") {
        const userType = signInData.email.includes("personal") ? "personal" : "student";
        mockLogin(userType, signInData.email);
        toast.success("Login realizado com sucesso!");

        // Forçar um pequeno delay para garantir que o localStorage seja atualizado
        setTimeout(() => {
          const redirectPath = userType === "personal" ? "/personal/dashboard" : "/student/dashboard";
          navigate(redirectPath, { replace: true });
        }, 100);

        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: signInData.email,
        password: signInData.password,
      });

      if (error) throw error;

      if (data?.user) {
        const userType = data.user.user_metadata?.user_type || "student";
        toast.success("Login realizado com sucesso!");
        navigate(userType === "personal" ? "/personal/dashboard" : "/student/dashboard");
      }
    } catch (error: unknown) {
      const err = error as { message?: string } | undefined;
      toast.error(err?.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-dark">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-energy mb-4 glow-primary">
            <Dumbbell className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Personal & Aluno</h1>
          <p className="text-muted-foreground">Treino e evolução em um só lugar</p>
        </div>

        <Card className="p-6 glass border-border">
          <div className="mb-6">
            <Label className="mb-3 block text-sm font-medium">Você é:</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant={mode === "student" ? "default" : "outline"}
                onClick={() => setMode("student")}
                className="flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Aluno
              </Button>
              <Button
                type="button"
                variant={mode === "personal" ? "default" : "outline"}
                onClick={() => setMode("personal")}
                className="flex items-center gap-2"
              >
                <Dumbbell className="w-4 h-4" />
                Personal
              </Button>
            </div>
          </div>

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Cadastrar</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      value={signInData.email}
                      onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signin-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={signInData.password}
                      onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Entrando..." : "Entrar"}
                </Button>
              </form>
              
              <div className="mt-4 space-y-2">
                <p className="text-xs text-muted-foreground text-center">Login rápido para teste:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label="Login rápido como Aluno"
                    onClick={() => {
                      mockLogin("student", "aluno@teste.com");
                      toast.success("Login como aluno realizado!");
                      navigate("/student/dashboard");
                    }}
                  >
                    👤 Aluno
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label="Login rápido como Personal"
                    onClick={() => {
                      mockLogin("personal", "personal@teste.com");
                      toast.success("Login como personal realizado!");
                      navigate("/personal/dashboard");
                    }}
                  >
                    💪 Personal
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Nome</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Seu nome"
                      className="pl-10"
                      value={signUpData.name}
                      onChange={(e) => setSignUpData({ ...signUpData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={signUpData.password}
                      onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Criando conta..." : "Criar conta"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
