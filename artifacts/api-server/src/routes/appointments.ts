import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, patientsTable, doctorsTable, insertAppointmentSchema } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/appointments", async (req, res) => {
  try {
    const appointments = await db.select().from(appointmentsTable).orderBy(desc(appointmentsTable.id));
    res.json(appointments.map(a => ({
      ...a,
      reason: a.reason ?? undefined,
      notes: a.notes ?? undefined,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list appointments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/appointments", async (req, res) => {
  try {
    const parsed = insertAppointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const { patientId, doctorId, appointmentDate, appointmentTime } = parsed.data;

    // Check for overlapping appointments for the same doctor
    const existing = await db
      .select()
      .from(appointmentsTable)
      .where(
        and(
          eq(appointmentsTable.doctorId, doctorId),
          eq(appointmentsTable.appointmentDate, appointmentDate),
          eq(appointmentsTable.appointmentTime, appointmentTime),
          eq(appointmentsTable.status, "scheduled"),
        )
      );

    if (existing.length > 0) {
      res.status(409).json({ error: "Doctor already has an appointment at this date and time" });
      return;
    }

    const now = new Date().toISOString();
    const [appointment] = await db
      .insert(appointmentsTable)
      .values({ ...parsed.data, status: "scheduled", createdAt: now })
      .returning();

    res.status(201).json({
      ...appointment,
      reason: appointment.reason ?? undefined,
      notes: appointment.notes ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/appointments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [appointment] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, id));
    if (!appointment) {
      res.status(404).json({ error: "Appointment not found" });
      return;
    }
    res.json({
      ...appointment,
      reason: appointment.reason ?? undefined,
      notes: appointment.notes ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/appointments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [existing] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, id));
    if (!existing) {
      res.status(404).json({ error: "Appointment not found" });
      return;
    }
    await db.delete(appointmentsTable).where(eq(appointmentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/stats", async (req, res) => {
  try {
    const patients = await db.select().from(patientsTable);
    const doctors = await db.select().from(doctorsTable);
    const appointments = await db.select().from(appointmentsTable);

    const today = new Date().toISOString().split("T")[0];
    const todayAppointments = appointments.filter(a => a.appointmentDate === today);

    const scheduled = appointments.filter(a => a.status === "scheduled").length;
    const completed = appointments.filter(a => a.status === "completed").length;
    const cancelled = appointments.filter(a => a.status === "cancelled").length;

    res.json({
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      totalAppointments: appointments.length,
      todayAppointments: todayAppointments.length,
      appointmentsByStatus: { scheduled, completed, cancelled },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/recent-appointments", async (req, res) => {
  try {
    const results = await db
      .select({
        id: appointmentsTable.id,
        patientId: appointmentsTable.patientId,
        doctorId: appointmentsTable.doctorId,
        appointmentDate: appointmentsTable.appointmentDate,
        appointmentTime: appointmentsTable.appointmentTime,
        reason: appointmentsTable.reason,
        status: appointmentsTable.status,
        notes: appointmentsTable.notes,
        createdAt: appointmentsTable.createdAt,
        patientName: patientsTable.name,
        doctorName: doctorsTable.name,
        specialization: doctorsTable.specialization,
      })
      .from(appointmentsTable)
      .innerJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
      .innerJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
      .orderBy(desc(appointmentsTable.id))
      .limit(10);

    res.json(results.map(r => ({
      ...r,
      reason: r.reason ?? undefined,
      notes: r.notes ?? undefined,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get recent appointments");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
