import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

// AI Symptom Checker
router.post("/ai/symptom-checker", async (req, res) => {
  try {
    const { symptoms, patientAge } = req.body;
    if (!symptoms) {
      res.status(400).json({ error: "Symptoms are required" });
      return;
    }

    const ageContext = patientAge ? `The patient is ${patientAge} years old.` : "";
    const prompt = `You are a medical assistant AI. ${ageContext}
    
The patient reports the following symptoms: ${symptoms}

Please analyze these symptoms and provide:
1. A list of possible conditions/diseases (3-5 most likely)
2. Urgency level: "low", "moderate", or "high"  
3. General recommendations for the patient

Respond ONLY with valid JSON in exactly this format:
{
  "possibleConditions": ["condition1", "condition2", "condition3"],
  "urgencyLevel": "low|moderate|high",
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "disclaimer": "This is not a medical diagnosis. Please consult a qualified healthcare professional."
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: "You are a helpful medical assistant. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }
    const result = JSON.parse(jsonMatch[0]);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to check symptoms");
    res.status(500).json({ error: "Failed to analyze symptoms" });
  }
});

// AI Health Risk Analyzer
router.post("/ai/health-risk", async (req, res) => {
  try {
    const { symptoms, age, weight, hemoglobin, gender } = req.body;
    if (!symptoms || !age) {
      res.status(400).json({ error: "Symptoms and age are required" });
      return;
    }

    const prompt = `You are a clinical health risk assessment AI.

Patient Information:
- Age: ${age} years
- Gender: ${gender ?? "Not specified"}
- Weight: ${weight ? `${weight} kg` : "Not provided"}
- Hemoglobin: ${hemoglobin ? `${hemoglobin} g/dL` : "Not provided"}
- Reported Symptoms: ${symptoms}

Analyze the patient's health risk profile considering all provided information. Pay special attention to:
- Hemoglobin levels: Normal is 13.5-17.5 g/dL for males, 12-15.5 g/dL for females (anemia risk if low)
- Weight in context of age and gender (obesity/underweight risks)
- Symptom patterns that may indicate conditions like PCOD, anemia, diabetes, hypertension, etc.

Provide:
1. Overall risk level: "Low", "Medium", or "High"
2. Possible conditions (3-5) considering ALL factors
3. Specific advice (3-5 actionable items)
4. Recommended lab tests (if any)

Respond ONLY with valid JSON in exactly this format:
{
  "riskLevel": "Low|Medium|High",
  "possibleConditions": ["condition1", "condition2"],
  "advice": ["advice1", "advice2", "advice3"],
  "labRecommendations": ["test1", "test2"],
  "disclaimer": "This AI analysis is not a substitute for professional medical evaluation. Please consult a qualified doctor."
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: "You are a clinical health risk assessment tool. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }
    const result = JSON.parse(jsonMatch[0]);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to analyze health risk");
    res.status(500).json({ error: "Failed to analyze health risk" });
  }
});

export default router;
