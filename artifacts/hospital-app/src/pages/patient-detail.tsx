import { useParams, Link } from "wouter";
import { useGetPatient, getGetPatientQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, UserCircle, Phone, Mail, MapPin, Droplets, Calendar as CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";

export default function PatientDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: patient, isLoading } = useGetPatient(id, {
    query: { enabled: !!id, queryKey: getGetPatientQueryKey(id) }
  });

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-10 w-40" /><Skeleton className="h-[400px] w-full" /></div>;
  }

  if (!patient) {
    return <div>Patient not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/patients">
          <Button variant="outline" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Patient Profile</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 border-border/50 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center pb-6 border-b border-border/40">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                <UserCircle className="h-12 w-12" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{patient.name}</h2>
              <p className="text-muted-foreground">{patient.age} years • {patient.gender}</p>
            </div>
            
            <div className="pt-6 space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Droplets className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Blood Group</p>
                  <p className="font-medium">{patient.bloodGroup || "Not recorded"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Phone</p>
                  <p className="font-medium">{patient.phone || "Not recorded"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Email</p>
                  <p className="font-medium">{patient.email || "Not recorded"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Address</p>
                  <p className="font-medium">{patient.address || "Not recorded"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarIcon className="h-5 w-5 text-primary" /> 
                Appointments & History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed border-border/50">
                <p>Medical history will be displayed here.</p>
                <Link href="/appointments">
                  <Button variant="link" className="mt-2 text-primary">View all appointments</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}