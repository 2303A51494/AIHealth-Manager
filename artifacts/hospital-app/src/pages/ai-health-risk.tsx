import { useState } from "react";
import { useAnalyzeHealthRisk } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { HeartPulse, Activity, AlertTriangle, ShieldCheck, FileWarning, FlaskConical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function HealthRisk() {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [hemoglobin, setHemoglobin] = useState("");
  const [gender, setGender] = useState("");
  
  const analyzeRisk = useAnalyzeHealthRisk();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim() || !age) return;
    
    analyzeRisk.mutate({
      data: {
        symptoms,
        age: parseInt(age),
        weight: weight ? parseFloat(weight) : undefined,
        hemoglobin: hemoglobin ? parseFloat(hemoglobin) : undefined,
        gender: gender || undefined
      }
    });
  };

  const getRiskBadge = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("high")) return "bg-red-500 text-white shadow-red-500/20";
    if (l.includes("medium") || l.includes("moderate")) return "bg-amber-500 text-white shadow-amber-500/20";
    return "bg-green-500 text-white shadow-green-500/20";
  };

  const getRiskIcon = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("high")) return <FileWarning className="h-6 w-6" />;
    if (l.includes("medium") || l.includes("moderate")) return <AlertTriangle className="h-6 w-6" />;
    return <ShieldCheck className="h-6 w-6" />;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4">
          <HeartPulse className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Health Risk Assessment</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Comprehensive AI evaluation of patient vitals and symptoms to stratify clinical risk.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm sticky top-20">
            <CardHeader>
              <CardTitle className="text-lg">Patient Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input id="age" type="number" value={age} onChange={(e) => setAge(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select onValueChange={setGender} value={gender}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input id="weight" type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hemoglobin">Hemoglobin (g/dL)</Label>
                    <Input id="hemoglobin" type="number" step="0.1" value={hemoglobin} onChange={(e) => setHemoglobin(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="symptoms">Presenting Symptoms & History *</Label>
                  <Textarea 
                    id="symptoms"
                    placeholder="Enter complete clinical picture..."
                    className="min-h-[120px] resize-none"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={analyzeRisk.isPending || !symptoms.trim() || !age}
                >
                  {analyzeRisk.isPending ? "Computing Risk Profile..." : "Calculate Risk Score"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!analyzeRisk.data && !analyzeRisk.isPending ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border/50 rounded-xl text-muted-foreground bg-muted/20"
              >
                <Activity className="h-16 w-16 mb-4 text-muted" />
                <h3 className="text-lg font-medium text-foreground mb-2">Awaiting Patient Data</h3>
                <p className="max-w-sm">Enter patient details and symptoms to generate a comprehensive risk assessment and lab recommendations.</p>
              </motion.div>
            ) : analyzeRisk.isPending ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="h-32 bg-muted/50 animate-pulse rounded-xl" />
                <div className="grid grid-cols-2 gap-6">
                  <div className="h-64 bg-muted/50 animate-pulse rounded-xl" />
                  <div className="h-64 bg-muted/50 animate-pulse rounded-xl" />
                </div>
              </motion.div>
            ) : analyzeRisk.data ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className={`p-6 rounded-2xl flex items-center justify-between shadow-lg ${getRiskBadge(analyzeRisk.data.riskLevel)}`}>
                  <div>
                    <p className="text-white/80 font-medium text-sm uppercase tracking-wider mb-1">Calculated Risk Level</p>
                    <h2 className="text-3xl font-bold capitalize tracking-tight">{analyzeRisk.data.riskLevel} Risk</h2>
                  </div>
                  <div className="bg-white/20 p-4 rounded-xl backdrop-blur-sm">
                    {getRiskIcon(analyzeRisk.data.riskLevel)}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-border/50 shadow-sm h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" /> Potential Conditions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {analyzeRisk.data.possibleConditions.map((condition, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                            <span className="text-foreground">{condition}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-border/50 shadow-sm h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <FlaskConical className="h-4 w-4 text-primary" /> Recommended Labs
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {analyzeRisk.data.labRecommendations && analyzeRisk.data.labRecommendations.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {analyzeRisk.data.labRecommendations.map((lab, i) => (
                            <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
                              {lab}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No specific labs recommended.</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Clinical Advice</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analyzeRisk.data.advice.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm p-3 rounded-lg bg-muted/30">
                          <span className="font-semibold text-primary">{i + 1}.</span>
                          <span className="text-foreground leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-muted-foreground mt-6 pt-4 border-t border-border/50 italic">
                      Disclaimer: {analyzeRisk.data.disclaimer}
                    </p>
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