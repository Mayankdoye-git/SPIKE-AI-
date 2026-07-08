import { inngest } from "./client";
import { PrismaClient } from "@prisma/client";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const db = globalThis.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db;
}

export const generateIndustryInsights = inngest.createFunction(
  { 
    id: "generate-industry-insights",
    name: "Generate Industry Insights",
    triggers: {
      cron: "0 0 * * 0"
    }
  },
  async ({ step }) => {
    const industries = await step.run("Fetch industries", async () => {
      return await db.industryInsight.findMany({
        select: { industry: true },
      });
    });

    for (const { industry } of industries) {
      const prompt = `
          Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
          {
            "salaryRanges": [
              { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
            ],
            "growthRate": number,
            "demandLevel": "HIGH" | "MEDIUM" | "LOW",
            "topSkills": ["skill1", "skill2"],
            "MarketOutlook": "POSITIVE" | "STABLE" | "NEGATIVE",
            "KeyTrends": ["trend1", "trend2"],
            "recommendedSkills": ["skill1", "skill2"]
          }
          
          IMPORTANT: 
          - Return ONLY the JSON. No additional text, notes, or markdown formatting.
          - Use exact field names: "demandLevel" (lowercase d), "MarketOutlook" (capital M), "KeyTrends" (capital K)
          - Use exact enum values: "HIGH"/"MEDIUM"/"LOW" for demandLevel, "POSITIVE"/"STABLE"/"NEGATIVE" for MarketOutlook
          - Include at least 5 common roles for salary ranges with realistic data
          - Growth rate should be a percentage number (e.g., 5.2 for 5.2% growth)
          - Include at least 5 skills and trends
        `;

      const insights = await step.run("Generate AI insights", async () => {
        try {
          const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 8192,
            },
          });
          const result = await model.generateContent(prompt);
          const response = result.response;
          const text = response.text() || " ";

          const cleanedText = text.replace(/```(?:json)?\n?/g, " ").trim();
          return JSON.parse(cleanedText);
        } catch (error) {
          console.warn(
            "AI generation failed, using placeholder data:",
            error.message
          );
          // Return placeholder data if AI fails
          return {
            salaryRanges: [
              {
                role: "Entry Level",
                min: 45000,
                max: 65000,
                median: 55000,
                location: "US",
              },
              {
                role: "Mid Level",
                min: 65000,
                max: 95000,
                median: 80000,
                location: "US",
              },
              {
                role: "Senior Level",
                min: 95000,
                max: 140000,
                median: 115000,
                location: "US",
              },
            ],
            growthRate: 5.2,
            demandLevel: "MEDIUM",
            topSkills: [
              "Communication",
              "Problem Solving",
              "Technical Skills",
              "Leadership",
              "Adaptability",
            ],
            MarketOutlook: "STABLE",
            KeyTrends: [
              "Remote work opportunities increasing",
              "Focus on digital transformation",
              "Emphasis on continuous learning",
            ],
            recommendedSkills: [
              "Data Analysis",
              "Project Management",
              "Digital Marketing",
            ],
          };
        }
      });

      await step.run(`Update ${industry} insights`, async () => {
        await db.industryInsight.update({
          where: { industry },

          data: {
            ...insights,
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        });
      });
    }
  }
);
