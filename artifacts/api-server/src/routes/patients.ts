import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { patientsTable, insertPatientSchema } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/patients", async (req, res) => {
  try {
    const patients = await db.select().from(patientsTable).orderBy(patientsTable.id);
    res.json(patients.map(p => ({
      ...p,
      bloodGroup: p.bloodGroup ?? undefined,
      phone: p.phone ?? undefined,
      email: p.email ?? undefined,
      address: p.address ?? undefined,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list patients");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/patients", async (req, res) => {
  try {
    const parsed = insertPatientSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const now = new Date().toISOString();
    const [patient] = await db.insert(patientsTable).values({ ...parsed.data, createdAt: now }).returning();
    res.status(201).json({
      ...patient,
      bloodGroup: patient.bloodGroup ?? undefined,
      phone: patient.phone ?? undefined,
      email: patient.email ?? undefined,
      address: patient.address ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create patient");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/patients/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, id));
    if (!patient) {
      res.status(404).json({ error: "Patient not found" });
      return;
    }
    res.json({
      ...patient,
      bloodGroup: patient.bloodGroup ?? undefined,
      phone: patient.phone ?? undefined,
      email: patient.email ?? undefined,
      address: patient.address ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get patient");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
