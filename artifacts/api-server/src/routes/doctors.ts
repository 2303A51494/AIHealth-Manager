import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { doctorsTable, insertDoctorSchema } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/doctors", async (req, res) => {
  try {
    const doctors = await db.select().from(doctorsTable).orderBy(doctorsTable.id);
    res.json(doctors.map(d => ({
      ...d,
      phone: d.phone ?? undefined,
      email: d.email ?? undefined,
      experience: d.experience ?? undefined,
      qualification: d.qualification ?? undefined,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list doctors");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/doctors", async (req, res) => {
  try {
    const parsed = insertDoctorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const now = new Date().toISOString();
    const [doctor] = await db.insert(doctorsTable).values({ ...parsed.data, createdAt: now }).returning();
    res.status(201).json({
      ...doctor,
      phone: doctor.phone ?? undefined,
      email: doctor.email ?? undefined,
      experience: doctor.experience ?? undefined,
      qualification: doctor.qualification ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create doctor");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/doctors/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
    if (!doctor) {
      res.status(404).json({ error: "Doctor not found" });
      return;
    }
    res.json({
      ...doctor,
      phone: doctor.phone ?? undefined,
      email: doctor.email ?? undefined,
      experience: doctor.experience ?? undefined,
      qualification: doctor.qualification ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get doctor");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
