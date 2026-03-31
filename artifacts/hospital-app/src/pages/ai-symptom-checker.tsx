import { useState } from "react";
import { useCheckSymptoms } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Activity, AlertCircle, AlertTriangle, CheckCircle2, ChevronRight, Stethoscope } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState("");
  const checkSymptoms = useCheckSymptoms();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    
    checkSymptoms.mutate({
      data: {
        symptoms,
        patientAge: age ? parseInt(age) : undefined
      }
    });
  };

  const getUrgencyIcon = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("emergency") || l.includes("high")) return <AlertCircle className="h-5 w-5 text-destructive" />;
    if (l.includes("moderate") || l.includes("medium")) return <AlertTriangle className="h-5 w-5 text-amber-500" />;
    return <CheckCircle2 className="h-5 w-5 text-green-500" />;
  };

  const getUrgencyColor = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("emergency") || l.includes("high")) return "text-destructive border-destructive/20 bg-destructive/10";
    if (l.includes("moderate") || l.includes("medium")) return "text-amber-600 border-amber-500/20 bg-amber-500/10";
    return "text-green-600 border-green-500/20 bg-green-500/10";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Activity className="h-8 w-8 text-primary" /> AI Symptom Checker
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Describe patient symptoms to get AI-powered clinical insights and differential diagnosis.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm h-fit">
          <CardHeader>
            <CardTitle>Enter Symptoms</CardTitle>
            <CardDescription>Provide as much detail as possible for accurate results.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="symptoms">Symptoms Description</Label>
                <Textarea 
                  id="symptoms"
                  placeholder="e.g. Patient presents with sharp chest pain radiating to the left arm, shortness of breath, and diaphoresis that started 30 minutes ago."
                  className="min-h-[150px] resize-none focus-visible:ring-primary"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Patient Age (Optional)</Label>
                <Input 
                  id="age" 
                  type="number" 
                  placeholder="e.g. 45" 
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={checkSymptoms.isPending || !symptoms.trim()}
              >
                {checkSymptoms.isPending ? "Analyzing..." : "Analyze Symptoms"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div>
          <AnimatePresence mode="wait">
            {!checkSymptoms.data && !checkSymptoms.isPending ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border/50 rounded-xl text-muted-foreground bg-muted/20"
              >
                <Stethoscope className="h-16 w-16 mb-4 text-muted" />
                <h3 className="text-lg font-medium text-foreground mb-2">Awaiting Input</h3>
                <p>Enter patient symptoms on the left to generate clinical insights, differential diagnoses, and triage recommendations.</p>
              </motion.div>
            ) : checkSymptoms.isPending ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="h-24 bg-muted/50 animate-pulse rounded-xl" />
                <div className="h-48 bg-muted/50 animate-pulse rounded-xl" />
                <div className="h-32 bg-muted/50 animate-pulse rounded-xl" />
              </motion.div>
            ) : checkSymptoms.data ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className={`p-4 rounded-xl border flex items-start gap-3 ${getUrgencyColor(checkSymptoms.data.urgencyLevel)}`}>
                  <div className="mt-0.5">{getUrgencyIcon(checkSymptoms.data.urgencyLevel)}</div>
                  <div>
                    <h4 className="font-semibold capitalize tracking-tight">Triage Level: {checkSymptoms.data.urgencyLevel}</h4>
                    <p className="text-sm mt-1 opacity-90">{checkSymptoms.data.disclaimer}</p>
                  </div>
                </div>

                <Card className="border-border/50 shadow-sm overflow-hidden">
                  <div className="bg-muted/50 px-6 py-3 border-b border-border/50 font-medium flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" /> Possible Conditions
                  </div>
                  <CardContent className="p-0">
                    <ul className="divide-y divide-border/40">
                      {checkSymptoms.data.possibleConditions.map((condition, i) => (
                        <li key={i} className="px-6 py-3 text-sm flex items-start gap-2">
                          <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{condition}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-border/50 shadow-sm overflow-hidden">
                  <div className="bg-muted/50 px-6 py-3 border-b border-border/50 font-medium flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-primary" /> Clinical Recommendations
                  </div>
                  <CardContent className="p-0">
                    <ul className="divide-y divide-border/40">
                      {checkSymptoms.data.recommendations.map((rec, i) => (
                        <li key={i} className="px-6 py-3 text-sm flex items-start gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-1.5 mx-1" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}