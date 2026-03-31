import { useParams, Link } from "wouter";
import { useGetDoctor, getGetDoctorQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Stethoscope, Phone, Mail, Award, BadgeCheck, Clock, CalendarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DoctorDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: doctor, isLoading } = useGetDoctor(id, {
    query: { enabled: !!id, queryKey: getGetDoctorQueryKey(id) }
  });

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-10 w-40" /><Skeleton className="h-[400px] w-full" /></div>;
  }

  if (!doctor) {
    return <div>Doctor not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/doctors">
          <Button variant="outline" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Doctor Profile</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 border-border/50 shadow-sm relative overflow-hidden">
          <div className="h-24 bg-primary/10 absolute top-0 left-0 right-0 z-0"></div>
          <CardContent className="pt-12 relative z-10">
            <div className="flex flex-col items-center text-center pb-6 border-b border-border/40">
              <div className="h-24 w-24 rounded-2xl bg-background border-4 border-background flex items-center justify-center text-primary mb-4 shadow-sm">
                <Stethoscope className="h-10 w-10" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{doctor.name}</h2>
              <Badge variant="secondary" className="mt-2 font-medium bg-primary/10 text-primary border-none">
                {doctor.specialization}
              </Badge>
              <div className="mt-4 flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  {doctor.available && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${doctor.available ? 'bg-green-500' : 'bg-destructive'}`}></span>
                </span>
                <span className="text-sm font-medium">{doctor.available ? "Available for appointments" : "Currently unavailable"}</span>
              </div>
            </div>
            
            <div className="pt-6 space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Qualifications</p>
                  <p className="font-medium">{doctor.qualification || "Not recorded"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <BadgeCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Experience</p>
                  <p className="font-medium">{doctor.experience ? `${doctor.experience} Years` : "Not recorded"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Contact</p>
                  <p className="font-medium">{doctor.phone || "Not recorded"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-secondary rounded-md text-secondary-foreground">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Email</p>
                  <p className="font-medium">{doctor.email || "Not recorded"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarIcon className="h-5 w-5 text-primary" /> 
                Schedule
              </CardTitle>
              <Link href="/appointments">
                <Button size="sm">Book Appointment</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>Doctor's upcoming schedule will be displayed here.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}