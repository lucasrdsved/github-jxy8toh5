import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import PersonalDashboardComplete from "./pages/PersonalDashboardComplete";
import StudentDashboardComplete from "./pages/StudentDashboardComplete";
import StudentWorkout from "./pages/StudentWorkout";
import WorkoutExecution from "./pages/WorkoutExecution";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

import { InstallBanner } from "@/components/ui/install-banner";
import { OfflineIndicator } from "@/components/shared/OfflineIndicator";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <InstallBanner />
      <OfflineIndicator />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/personal/dashboard" element={<PersonalDashboardComplete />} />
          <Route path="/student/dashboard" element={<StudentDashboardComplete />} />
          <Route path="/student/workout" element={<StudentWorkout />} />
          <Route path="/student/workout/execute" element={<WorkoutExecution />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
