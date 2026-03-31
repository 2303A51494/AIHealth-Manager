import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Pages
import Dashboard from "@/pages/dashboard";
import Patients from "@/pages/patients";
import PatientDetail from "@/pages/patient-detail";
import Doctors from "@/pages/doctors";
import DoctorDetail from "@/pages/doctor-detail";
import Appointments from "@/pages/appointments";
import SymptomChecker from "@/pages/ai-symptom-checker";
import HealthRisk from "@/pages/ai-health-risk";
import Chatbot from "@/pages/ai-chatbot";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/patients" component={Patients} />
        <Route path="/patients/:id" component={PatientDetail} />
        <Route path="/doctors" component={Doctors} />
        <Route path="/doctors/:id" component={DoctorDetail} />
        <Route path="/appointments" component={Appointments} />
        <Route path="/ai/symptom-checker" component={SymptomChecker} />
        <Route path="/ai/health-risk" component={HealthRisk} />
        <Route path="/ai/chatbot" component={Chatbot} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;