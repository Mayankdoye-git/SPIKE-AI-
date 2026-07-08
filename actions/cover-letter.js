"use server";

import { db, withDbRetry } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await withDbRetry(() => db.user.findUnique({
    where: { clerkUserId: userId },
  }));

  if (!user) throw new Error("User not found");
  return user;
}

function toPlainCoverLetter(letter) {
  if (!letter) return null;

  return {
    ...letter,
    createdAt: letter.createdAt.toISOString(),
    updatedAt: letter.updatedAt.toISOString(),
  };
}

export async function getCoverLetter() {
  const user = await getCurrentUser();

  const letter = await withDbRetry(() => db.coverLetter.findUnique({
    where: { UserID: user.id },
  }));

  return toPlainCoverLetter(letter);
}

export async function getCoverLetterById(id) {
  const user = await getCurrentUser();

  const letter = await withDbRetry(() => db.coverLetter.findFirst({
    where: {
      id,
      UserID: user.id,
    },
  }));

  if (!letter) throw new Error("Cover letter not found");
  return toPlainCoverLetter(letter);
}

export async function generateCoverLetter(formData) {
  const user = await getCurrentUser();

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const skills = Array.isArray(user.skills) ? user.skills.join(", ") : "";

  // Resume Integration: Use custom resume content if provided, otherwise query active resume
  let resumeContent = "";
  if (formData.customResumeContent) {
    resumeContent = formData.customResumeContent;
  } else {
    const resume = await withDbRetry(() => db.resume.findUnique({
      where: { UserID: user.id },
    }));
    if (resume) {
      resumeContent = resume.content;
    }
  }

  const resumeContext = resumeContent ? `
Here is the candidate's professional resume content to extract projects, experiences, and metrics from:
${resumeContent}
` : "";

  let lengthInstruction = "";
  if (formData.length === "short") {
    lengthInstruction = `
- Strict length constraint: **150 to 200 words**.
- Keep paragraphs extremely concise (2-3 short sentences each).
- Focus on a single key project or experience and explain why the candidate is excited about ${formData.companyName}.
- Do NOT list more than 3-4 key skills; avoid enumerating skills or technologies.
`;
  } else if (formData.length === "detailed") {
    lengthInstruction = `
- Strict length constraint: **300 to 450 words**.
- Provide detailed skills alignment and elaborate on 1-2 projects showing impact, action verbs, and quantitative outcomes.
- Highlight candidate's bio and background details.
`;
  } else {
    // Default is standard (200-300 words)
    lengthInstruction = `
- Strict length constraint: **200 to 300 words**.
- Balance brevity and detail. Highlight one main project/internship and align key skills to the role.
- Keep technologies and skills mentioned to a minimum (only mention 4-5 relevant ones that directly fit the role, do not copy-paste lists of technologies).
`;
  }

  const prompt = `
Write a highly personalized, role-specific cover letter tailored to the job description and the candidate's resume/profile. 

Avoid AI-generated filler, technology stuffing, or sounding like a generic template. The letter should tell a compelling story: why the candidate fits, why they want to join ${formData.companyName}, and the specific value they bring.

Candidate Info (from profile):
- Industry: ${user.industry || "General"}
- Experience: ${user.experience ?? 0} years
- Skills: ${skills || "Not provided"}
- Bio: ${user.bio || "Not provided"}
${resumeContext}

Job Details:
- Company: ${formData.companyName}
- Job title: ${formData.jobTitle}
- Hiring manager: ${formData.hiringManager || "Hiring Manager"}
- Tone: ${formData.tone || "professional"}
- Job description: ${formData.jobDescription}

Structure & Writing Guide:
1. **Personalized Opening**: Address the hiring manager (${formData.hiringManager || "Hiring Manager"}) directly. Open with an engaging hook sentence explaining why you want to work at ${formData.companyName} specifically for their mission/work (do not use generic opening templates).
2. **Skills & Value Fit**: Instead of listing every technology in a block of skills, explain how 2-3 of your top skills make you a strong fit for the specific requirements of the ${formData.jobTitle} role.
3. **Projects/Experiences**: Highlight a single key internship, project, or experience from the resume, explaining the impact or what you built, using active verbs and metrics if available.
4. **Enthusiastic Closing**: Reiterate your excitement for ${formData.companyName} and suggest a conversation.

Rules:
- Mention the company name (${formData.companyName}) naturally.
- Mention the job title (${formData.jobTitle}) naturally.
- Do NOT repeat the same technologies multiple times or dump long lists of skills. Focus on context and application.
- Infuse ATS-friendly keywords from the job description naturally, without sacrificing readability or natural human flow.
- Ensure professional grammar, clear transitions, and a human-sounding voice.
- Avoid generic phrases or templates (e.g. "I am writing to express my interest...", "I am highly proficient in...", "I possess strong capabilities...", "My skills also extend...", "dynamic self-starter", "think outside the box").
- Return ONLY the final letter text. Do not include markdown headers, subject lines, addresses, dates, or chat commentary.
${lengthInstruction}
`;

  const result = await model.generateContent(prompt);
  const content = result.response.text().trim();

  const letter = await withDbRetry(() => db.coverLetter.upsert({
    where: { UserID: user.id },
    update: {
      content,
      jobDescription: formData.jobDescription,
      companyName: formData.companyName,
      jobTitle: formData.jobTitle,
    },
    create: {
      UserID: user.id,
      content,
      jobDescription: formData.jobDescription,
      companyName: formData.companyName,
      jobTitle: formData.jobTitle,
    },
  }));

  revalidatePath("/ai-cover-letter");
  revalidatePath(`/ai-cover-letter/${letter.id}`);
  return toPlainCoverLetter(letter);
}

export async function saveCoverLetter(formData) {
  const user = await getCurrentUser();

  if (!formData.content || formData.content.trim().length < 50) {
    throw new Error("Cover letter content must be at least 50 characters.");
  }

  const letter = await withDbRetry(() => db.coverLetter.upsert({
    where: { UserID: user.id },
    update: {
      content: formData.content,
      jobDescription: formData.jobDescription || "",
      companyName: formData.companyName,
      jobTitle: formData.jobTitle,
    },
    create: {
      UserID: user.id,
      content: formData.content,
      jobDescription: formData.jobDescription || "",
      companyName: formData.companyName,
      jobTitle: formData.jobTitle,
    },
  }));

  revalidatePath("/ai-cover-letter");
  revalidatePath(`/ai-cover-letter/${letter.id}`);
  return toPlainCoverLetter(letter);
}
