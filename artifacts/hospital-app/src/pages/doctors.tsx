import { useState } from "react";
import { Link } from "wouter";
import { useListDoctors, useCreateDoctor, getListDoctorsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, Plus, Stethoscope, Phone, Mail, Award, BadgeCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const doctorSchema = z.object({
  name: z.string().min(2, "Name is required"),
  specialization: z.string().min(2, "Specialization is required"),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  experience: z.coerce.number().optional(),
  qualification: z.string().optional(),
});

type DoctorFormValues = z.infer<typeof doctorSchema>;

export default function Doctors() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { data: doctors, isLoading } = useListDoctors();
  const createDoctor = useCreateDoctor();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: "",
      specialization: "",
      phone: "",
      email: "",
      experience: 0,
      qualification: "",
    },
  });

  const onSubmit = (data: DoctorFormValues) => {
    createDoctor.mutate(
      { data: { ...data, available: true } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
          setOpen(false);
          form.reset();
          toast({ title: "Doctor added successfully" });
        },
        onError: () => {
          toast({ title: "Failed to add doctor", variant: "destructive" });
        },
      }
    );
  };

  const filteredDoctors = doctors?.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.specialization.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Medical Staff</h1>
          <p className="text-muted-foreground mt-1">Manage doctors and specializations.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Doctor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Doctor</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl><Input placeholder="Dr. Sarah Smith" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="specialization"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specialization</FormLabel>
                      <FormControl><Input placeholder="Cardiology" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl><Input placeholder="+1 234 567 8900" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl><Input placeholder="dr.smith@example.com" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="experience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experience (years)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="qualification"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qualification</FormLabel>
                        <FormControl><Input placeholder="MD, FACC" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createDoctor.isPending}>
                  {createDoctor.isPending ? "Adding..." : "Save Doctor"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search doctors by name or specialization..." 
          className="pl-9 max-w-md bg-card/50 backdrop-blur-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1,2,3,4,5,6].map(i => <Card key={i} className="h-48 animate-pulse bg-muted/50" />)}
        </div>
      ) : (
        <motion.div 
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.05 }}
        >
          {filteredDoctors.map(doctor => (
            <motion.div 
              key={doctor.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Link href={`/doctors/${doctor.id}`}>
                <Card className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-md bg-card/50 backdrop-blur-sm group">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-14 w-14 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground">
                        <Stethoscope className="h-7 w-7" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-lg leading-tight text-foreground">{doctor.name}</h3>
                          {doctor.available ? (
                            <div className="h-2 w-2 rounded-full bg-green-500 mt-1.5" title="Available" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-destructive mt-1.5" title="Unavailable" />
                          )}
                        </div>
                        <Badge variant="secondary" className="mt-1.5 font-medium bg-primary/10 text-primary hover:bg-primary/20 border-none">
                          {doctor.specialization}
                        </Badge>
                        
                        <div className="mt-4 space-y-2">
                          {doctor.qualification && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Award className="h-3.5 w-3.5" /> {doctor.qualification}
                            </p>
                          )}
                          {doctor.experience ? (
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <BadgeCheck className="h-3.5 w-3.5" /> {doctor.experience} years experience
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
          {filteredDoctors.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No doctors found matching your search.
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}