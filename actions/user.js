"use server";

import { db, withDbRetry } from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateAIInsights } from "./dashboard";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


function toPlainUser(user) {
  if (!user) return null;
  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

async function findOrCreateUser(clerkUserId, email, name = null, imageUrl = null) {
  // 1. Try to find user by clerkUserId
  let user = await withDbRetry(() => db.user.findUnique({
    where: { clerkUserId },
  }));

  if (user) {
    return user;
  }

  // 2. Try to find user by email
  user = await withDbRetry(() => db.user.findUnique({
    where: { email },
  }));

  if (user) {
    // Link clerkUserId to existing user
    user = await withDbRetry(() => db.user.update({
      where: { id: user.id },
      data: { clerkUserId },
    }));
    return user;
  }

  // 3. Create new user
  user = await withDbRetry(() => db.user.create({
    data: {
      clerkUserId,
      email,
      name,
      imageUrl,
    },
  }));

  return user;
}

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    console.log("updateUser called with:", data);
    console.log("userId:", userId);

    const clerkUser = await currentUser();
    if (!clerkUser?.emailAddresses?.[0]?.emailAddress) {
      throw new Error("User email not found");
    }

    const email = clerkUser.emailAddresses[0].emailAddress;
    const name = `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || null;
    const imageUrl = clerkUser.imageUrl || null;

    const user = await findOrCreateUser(userId, email, name, imageUrl);

    console.log("User found/created:", user.id);

    const targetRoleToSave = data.targetRole === "Other" ? data.customTargetRole : data.targetRole;

    // Generate AI insights OUTSIDE the transaction
    let industryInsight = await withDbRetry(() => db.industryInsight.findUnique({
      where: {
        industry: data.industry,
      },
    }));

    if (!industryInsight) {
      try {
        const insights = await generateAIInsights(data.industry, targetRoleToSave, data.experienceLevel);
        industryInsight = await withDbRetry(() => db.industryInsight.create({
          data: {
            industry: data.industry,
            ...insights,
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        }));
      } catch (aiError) {
        console.warn("AI insights generation failed, creating placeholder:", aiError.message);
        // Create placeholder insights if AI generation fails
        industryInsight = await withDbRetry(() => db.industryInsight.create({
          data: {
            industry: data.industry,
            salaryRanges: [],
            growthRate: 0,
            demandLevel: "MEDIUM",
            topSkills: [],
            MarketOutlook: "STABLE",
            KeyTrends: [],
            recommendedSkills: [],
            nextUpdate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Retry in 1 day
          },
        }));
      }
    }

    // Normalize skills
    const normalizedSkills = Array.isArray(data.skills)
      ? data.skills
      : typeof data.skills === "string"
        ? data.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    console.log("Updating user with data:", {
      industry: data.industry,
      experienceLevel: data.experienceLevel,
      targetRole: targetRoleToSave,
      bio: data.bio,
      skills: normalizedSkills,
    });

    // Update user directly without transaction
    const updatedUser = await withDbRetry(() => db.user.update({
      where: {
        id: user.id,
      },
      data: {
        industry: data.industry,
        experienceLevel: data.experienceLevel,
        targetRole: targetRoleToSave,
        bio: data.bio || null,
        skills: normalizedSkills,
      },
    }));

    console.log("User updated successfully");
    return { success: true, user: toPlainUser(updatedUser) };
  } catch (error) {
    console.error("Error updating user and industry:", error.message);
    console.error("Full error:", error);
    console.error("Error stack:", error.stack);
    throw new Error(`Failed to update profile: ${error.message}`);
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  
  try {
    // Get the full user object from Clerk to access email
    const clerkUser = await currentUser();
    if (!clerkUser?.emailAddresses?.[0]?.emailAddress) {
      throw new Error("User email not found");
    }

    // Use centralized connection retry logic
    let user;
    try {
      const email = clerkUser.emailAddresses[0].emailAddress;
      const name = `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || null;
      const imageUrl = clerkUser.imageUrl || null;

      user = await findOrCreateUser(userId, email, name, imageUrl);
    } catch (dbError) {
      if (dbError.message.includes("Can't reach database server") || dbError.message.includes("database server")) {
        console.log("Database unavailable after retries, returning fallback");
        return {
          hasCompletedOnboarding: false,
          industry: null,
          error: "Database temporarily unavailable"
        };
      }
      throw dbError;
    }

    return {
      hasCompletedOnboarding: !!user?.industry && !!user?.targetRole,
      industry: user?.industry
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error.message);
    
    // Return a fallback response for any database connection errors
    if (error.message.includes("Can't reach database") || error.message.includes("database server")) {
      console.log("Database unavailable, returning fallback onboarding status");
      return {
        hasCompletedOnboarding: false,
        industry: null,
        error: "Database temporarily unavailable"
      };
    }
    
    // For other errors, still throw
    throw new Error("Failed to check onboarding status");
  }
}

export async function getUserProfile() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    // Get the full user object from Clerk to access email
    const clerkUser = await currentUser();
    if (!clerkUser?.emailAddresses?.[0]?.emailAddress) {
      throw new Error("User email not found");
    }
   
    const email = clerkUser.emailAddresses[0].emailAddress;
    const name = `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || null;
    const imageUrl = clerkUser.imageUrl || null;

    const user = await findOrCreateUser(userId, email, name, imageUrl);

    return { user: toPlainUser(user) };
  } catch (error) {
    console.error("Error fetching user profile:", error.message);
    throw new Error("Failed to fetch user profile: " + error.message);
  }
}

export async function getAICareerSummary() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        assessments: {
          orderBy: { createdAt: "desc" },
          take: 3
        },
        resume: true
      }
    }));

    if (!user) throw new Error("User not found");

    if (user.assessments.length === 0 && !user.resume) {
      return {
        summaryText: `Welcome to your SPIKE AI Career command center! Complete your first mock interview or upload a resume to generate your dynamic AI career summary.`,
        strengths: ["Profile initiated"],
        focusAreas: ["Mock Interviews", "Resume optimization"],
        recommendedNextStep: "Start your first mock interview simulation for your target role.",
        estimatedReadinessIncrease: 15
      };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
      You are an expert AI Career Coach compiling a dynamic, highly actionable career summary for a user.
      
      User Profile:
      - Target Role: ${user.targetRole || "Software Developer"}
      - Industry: ${user.industry || "Technology"}
      - Skills: ${user.skills ? user.skills.join(", ") : "None listed"}
      - Experience Level: ${user.experienceLevel || "Fresher"}
      
      Resume Details:
      - ATS Score: ${user.resume?.atsScore ? `${user.resume.atsScore}%` : "Not analyzed"}
      
      Recent Mock Interview Scores:
      ${user.assessments.map(a => `- ${a.category}: ${a.quizScore}%`).join("\n")}
      
      Based on this data, construct:
      1. A summary paragraph (1-2 sentences) of their current progress toward their target role.
      2. A list of 2 key strengths.
      3. A list of 2 focus areas / missing capabilities.
      4. A concrete, specific recommended next step.
      5. An estimated readiness score increase percentage (as an integer, e.g. 12 for +12%).
      
      Return the response in ONLY the following JSON format without any notes or markdown codeblocks:
      {
        "summaryText": "string",
        "strengths": ["string", "string"],
        "focusAreas": ["string", "string"],
        "recommendedNextStep": "string",
        "estimatedReadinessIncrease": number
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      return JSON.parse(cleanText);
    } catch (aiError) {
      console.warn("Gemini grading failed, using local fallback career summary:", aiError.message);
      return {
        summaryText: `You are actively preparing to become a ${user.targetRole || "Software Developer"}.`,
        strengths: ["Basic profile completed"],
        focusAreas: ["Practical mock simulation practice"],
        recommendedNextStep: `Launch the ${user.targetRole || "Software Developer"} mock interview simulator.`,
        estimatedReadinessIncrease: 10
      };
    }
  } catch (error) {
    console.error("Error generating AI career summary:", error.message);
    throw new Error("Failed to generate AI career summary: " + error.message);
  }
}