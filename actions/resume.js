"use server";

import { db, withDbRetry } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await withDbRetry(() =>
    db.user.findUnique({
      where: { clerkUserId: userId },
    })
  );

  if (!user) throw new Error("User not found");
  return user;
}

export async function getResumes() {
  const user = await getCurrentUser();
  const resumes = await withDbRetry(() =>
    db.resume.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    })
  );
  return resumes;
}

export async function getResumeDetails(resumeId) {
  const user = await getCurrentUser();
  const resume = await withDbRetry(() =>
    db.resume.findUnique({
      where: { id: resumeId, userId: user.id },
      include: {
        experiences: { orderBy: { order: "asc" } },
        educations: { orderBy: { order: "asc" } },
        projects: { orderBy: { order: "asc" } },
        certifications: { orderBy: { order: "asc" } },
      },
    })
  );
  return resume;
}

export async function createResume(title = "Untitled Resume", targetRole = null) {
  const user = await getCurrentUser();
  const resume = await withDbRetry(() =>
    db.resume.create({
      data: {
        userId: user.id,
        title,
        targetRole,
        isDefault: true,
      },
    })
  );
  return resume;
}

export async function updateResumeSettings(resumeId, settings) {
  const user = await getCurrentUser();
  const resume = await withDbRetry(() =>
    db.resume.update({
      where: { id: resumeId, userId: user.id },
      data: settings,
    })
  );
  revalidatePath("/resume");
  return resume;
}

export async function saveFullResume(resumeId, data) {
  const user = await getCurrentUser();
  
  // Extract relations
  const { experiences, educations, projects, certifications, ...baseData } = data;

  const resume = await withDbRetry(() =>
    db.resume.update({
      where: { id: resumeId, userId: user.id },
      data: {
        ...baseData,
        experiences: {
          deleteMany: {},
          create: (experiences || []).map(e => ({
            role: e.role, company: e.company, duration: e.duration, description: e.description, responsibilities: e.responsibilities, order: e.order
          }))
        },
        educations: {
          deleteMany: {},
          create: (educations || []).map(e => ({
            degree: e.degree, institution: e.institution, score: e.score, passingYear: e.passingYear, order: e.order
          }))
        },
        projects: {
          deleteMany: {},
          create: (projects || []).map(p => ({
            name: p.name, techStack: p.techStack, description: p.description, features: p.features, role: p.role, order: p.order
          }))
        },
        certifications: {
          deleteMany: {},
          create: (certifications || []).map(c => ({
            name: c.name, issuer: c.issuer, year: c.year, order: c.order
          }))
        }
      },
    })
  );
  revalidatePath("/resume");
  return resume;
}

export async function generateResumeData(targetRole, additionalContext = "") {
  const user = await getCurrentUser();

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  
  const prompt = `
You are an expert ATS Resume Writer. Generate a fully structured JSON response for a professional resume.
Target Role: ${targetRole || user.targetRole || "General"}
User Industry: ${user.industry || "General"}
Experience Level: ${user.experienceLevel || "Entry"}
Additional Context: ${additionalContext}

Return ONLY valid JSON matching this exact structure:
{
  "summary": "2-3 sentence career objective...",
  "coreSkills": ["Skill 1", "Skill 2"],
  "technicalSkills": ["Tech 1", "Tech 2"],
  "hobbies": ["Hobby 1"],
  "personalDetails": { "dob": "", "gender": "", "nationality": "", "languages": [] },
  "experiences": [
    {
      "role": "Job Title",
      "company": "Company Name",
      "duration": "MM YYYY - MM YYYY",
      "description": "Short description",
      "responsibilities": ["Bullet 1", "Bullet 2"]
    }
  ],
  "educations": [
    {
      "degree": "Degree",
      "institution": "University",
      "passingYear": "YYYY",
      "score": "GPA"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "role": "Role",
      "techStack": ["Tech 1"],
      "description": "Short description",
      "features": ["Feature 1"]
    }
  ],
  "certifications": [
    {
      "name": "Cert",
      "issuer": "Issuer",
      "year": "YYYY"
    }
  ]
}
`;
  
  const result = await model.generateContent(prompt);
  const response = result.response;
  
  let jsonString = response.text();
  jsonString = jsonString.replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "").trim();
  
  return JSON.parse(jsonString);
}

// --- AI Coach Features ---

export async function generateSummaryAI(targetRole, industry, skills) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const prompt = `
      You are an expert executive resume writer. Generate a professional summary for a resume.
      Target Role: ${targetRole || "Professional"}
      Industry: ${industry || "General"}
      Skills: ${skills || "Various"}
      
      Requirements:
      - Max 4 sentences.
      - Use strong action verbs.
      - Do not include placeholders.
      - Return ONLY the summary text, no markdown, no quotes.
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error("AI Summary generation failed:", error);
    throw error;
  }
}

export async function improveExperienceAI(currentText, targetRole) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const prompt = `
      You are an expert resume writer. Improve the following work experience description for a ${targetRole || "Professional"} role.
      
      Current Text: "${currentText}"
      
      Requirements:
      - Rewrite to be highly professional, impactful, and ATS-friendly.
      - Use strong action verbs and focus on quantifiable achievements if possible.
      - Keep it concise but powerful.
      - Return ONLY the improved text, no markdown formatting or commentary.
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error("AI Experience improvement failed:", error);
    throw error;
  }
}
