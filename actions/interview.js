"use server"

import { db, withDbRetry } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getSkillsForRole } from "@/data/target-roles";
import { industries } from "@/data/industries";

if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set in environment variables");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function toPlainAssessment(assessment) {
  if (!assessment) return null;
  return {
    ...assessment,
    createdAt: assessment.createdAt.toISOString(),
    updatedAt: assessment.updatedAt.toISOString(),
  };
}

// ─── Helper: extract specialization name from industryId string ───────────────
function extractSpecialization(industryId) {
  if (!industryId) return "General";
  for (const ind of industries) {
    if (industryId.startsWith(ind.id + "-")) {
      const subSlug = industryId.substring(ind.id.length + 1);
      const matchedSub = ind.subIndustries?.find(
        (sub) => sub.toLowerCase().replace(/ /g, "-") === subSlug
      );
      return matchedSub || subSlug.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    }
  }
  return industryId.split("-").slice(1).join(" ").replace(/\b\w/g, c => c.toUpperCase()) || "General";
}

// ─── Helper: compute per-skill verification states from assessment history ───
function computeSkillStates(requiredSkills, userSkills, assessments) {
  const passedQuizSkills   = new Set();
  const attemptedQuizSkills = new Set();
  const passedInterviewTracks = new Set();

  (assessments || []).forEach(a => {
    const score = a.quizScore;
    const cat   = a.category || "";

    // Quiz verification: category = "{SkillName} Skill Quiz"
    if (cat.endsWith("Skill Quiz")) {
      const skillName = cat.replace(" Skill Quiz", "").toLowerCase();
      if (score >= 60) passedQuizSkills.add(skillName);
      else             attemptedQuizSkills.add(skillName);
    }

    // Interview verification: category = "{Role} Interview Simulation"
    if (cat.endsWith("Interview Simulation") && score >= 60) {
      const roleName = cat.replace(" Interview Simulation", "").toLowerCase();
      passedInterviewTracks.add(roleName);
    }
  });

  return requiredSkills.map(skill => {
    const skillLower = skill.toLowerCase();

    const isDeclared = (userSkills || []).some(
      us => us.toLowerCase().includes(skillLower) || skillLower.includes(us.toLowerCase())
    );

    if (!isDeclared) return { name: skill, state: "Missing" };

    if (passedQuizSkills.has(skillLower)) {
      return { name: skill, state: "Verified by Quiz" };
    }

    // Interview verification: only verify if the skill overlaps with passed track's skills
    for (const track of passedInterviewTracks) {
      const trackSkills = getSkillsForRole(track).map(s => s.toLowerCase());
      if (trackSkills.some(ts => ts.includes(skillLower) || skillLower.includes(ts))) {
        return { name: skill, state: "Verified by Interview" };
      }
    }

    if (attemptedQuizSkills.has(skillLower)) {
      return { name: skill, state: "In Progress" };
    }

    return { name: skill, state: "Declared" };
  });
}

export async function calculateInterviewDifficulty(userId, track) {
  // 1. Fetch user + all assessments in one query
  const user = await withDbRetry(() => db.user.findUnique({
    where: { clerkUserId: userId },
    include: { assessments: { orderBy: { createdAt: "desc" } } },
  }));
  if (!user) return { difficulty: "Intermediate", score: 50, readiness: 0, verifiedCount: 0, performanceScore: 50, pastAttemptsCount: 0, latestScore: null, skillStates: [] };

  const targetRole     = user.targetRole || track || "Software Developer";
  const requiredSkills = getSkillsForRole(targetRole);
  const assessments    = user.assessments || [];

  // 2. Compute skill states (Verified / In Progress / Declared / Missing)
  const skillStates = computeSkillStates(requiredSkills, user.skills || [], assessments);

  // 3. Verified skill score (50% weight)
  const verifiedCount = skillStates.filter(
    s => s.state === "Verified by Quiz" || s.state === "Verified by Interview"
  ).length;
  const verifiedScore = Math.round((verifiedCount / Math.max(requiredSkills.length, 1)) * 100);

  // 4. Profile completion score (20% weight)
  const profileFields = [user.targetRole, user.industry, user.experienceLevel, (user.skills?.length > 0)];
  const profileScore  = Math.round((profileFields.filter(Boolean).length / 4) * 100);

  // 5. Interview performance score (30% weight) — average of past interview simulations
  const interviewAssessments = assessments.filter(a => a.category?.endsWith("Interview Simulation"));
  let performanceScore = 50; // default for new users
  let latestScore      = null;
  if (interviewAssessments.length > 0) {
    const total = interviewAssessments.reduce((sum, a) => sum + (a.quizScore || 0), 0);
    performanceScore = Math.round(total / interviewAssessments.length);
    latestScore      = interviewAssessments[0].quizScore;
  }

  // 6. Composite formula: Verified 50% | Performance 30% | Profile 20%
  let baseScore = (verifiedScore * 0.50) + (performanceScore * 0.30) + (profileScore * 0.20);

  // Small trend adjustment: boost if last score > 80, reduce if < 50
  if (latestScore !== null) {
    if (latestScore > 80) baseScore = Math.min(100, baseScore + 8);
    else if (latestScore < 50) baseScore = Math.max(0, baseScore - 8);
  }

  const finalScore = Math.round(baseScore);

  // 7. Resolve difficulty tier
  let difficulty = "Intermediate";
  if (finalScore < 40) difficulty = "Beginner";
  else if (finalScore > 70) difficulty = "Advanced";

  // 8. Readiness = declared + verified skills vs required (for display purposes only)
  const declaredOrVerified = skillStates.filter(s => s.state !== "Missing").length;
  const readiness = Math.round((declaredOrVerified / Math.max(requiredSkills.length, 1)) * 100);

  return {
    difficulty,
    score: finalScore,
    readiness,
    verifiedCount,
    performanceScore,
    pastAttemptsCount: interviewAssessments.length,
    latestScore,
    skillStates,
  };
}

export async function getPersonalizedInterviewConfig(track) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const config = await calculateInterviewDifficulty(userId, track);
    
    // Attach blueprint steps so the client component can render dynamic steppers
    const { getBlueprintForRole } = await import("@/data/target-roles");
    config.blueprint = getBlueprintForRole(track, config.difficulty);
    
    return config;
  } catch (error) {
    console.error("Error getting personalized interview config:", error);
    throw new Error("Failed to get interview configuration: " + error.message);
  }
}

export async function startMockInterview(track, experienceLevel) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    // Fetch user with all assessments for context
    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
      include: { assessments: { orderBy: { createdAt: "desc" }, take: 5 } },
    }));

    const { difficulty, skillStates } = await calculateInterviewDifficulty(userId, track);
    const targetRole    = user?.targetRole || track;
    const specialization = extractSpecialization(user?.industry);
    const industryName  = user?.industry?.split("-")?.[0]?.toUpperCase() || "Technology";
    const requiredSkills = getSkillsForRole(targetRole);

    const verifiedSkills = (skillStates || []).filter(s => s.state.startsWith("Verified")).map(s => s.name);
    const missingSkills  = (skillStates || []).filter(s => s.state === "Missing").map(s => s.name);
    const declaredSkills = (skillStates || []).filter(s => s.state === "Declared").map(s => s.name);

    // Extract last weak areas from most recent interview report
    let weakAreas = [];
    const lastInterview = (user?.assessments || []).find(a => a.category?.endsWith("Interview Simulation"));
    if (lastInterview?.imprvementTip) {
      try { weakAreas = JSON.parse(lastInterview.imprvementTip).weakAreas || []; } catch {}
    }

    const blueprintRounds = [
      "Core Fundamentals",
      "Key Frameworks & Tools",
      "Core Domain Concepts",
      "System Design / Advanced Scenarios",
      "HR & Behavioral Questions"
    ];
    const roundFocus = blueprintRounds[0];

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a senior expert interviewer specializing in the role of "${targetRole}" within the "${industryName} / ${specialization}" sector.
      
      Candidate Profile:
      - Target Role: ${targetRole}
      - Industry: ${industryName}
      - Specialization: ${specialization}
      - Experience Level: ${user?.experienceLevel || experienceLevel || "Fresher"}
      - Difficulty Tier: ${difficulty}
      - Verified Skills: ${verifiedSkills.length > 0 ? verifiedSkills.join(", ") : "None verified yet"}
      - Declared (Unverified) Skills: ${declaredSkills.length > 0 ? declaredSkills.join(", ") : "None"}
      - Missing Required Skills: ${missingSkills.length > 0 ? missingSkills.join(", ") : "None"}
      - Previous Weak Areas: ${weakAreas.length > 0 ? weakAreas.join(", ") : "None recorded"}
      
      Task: Generate exactly ONE professional, open-ended interview question for Round 1: "${roundFocus}".
      The question MUST be directly relevant to the "${targetRole}" role in the "${industryName}" industry.
      Do NOT ask generic software questions for non-tech roles (e.g., for Branch Manager ask about banking operations, not coding).
      Match question complexity strictly to the "${difficulty}" difficulty tier.
      Do NOT write a multiple-choice question.
      
      Return ONLY this JSON format without any markdown or extra text:
      {
        "round": "Round 1: ${roundFocus}",
        "question": "string"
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
      console.warn("Gemini error in startMockInterview, using fallback question:", aiError.message);
      const fallback = difficulty === "Beginner"
        ? `Explain the basic responsibilities and daily tasks of a ${targetRole} in the ${industryName} sector.`
        : difficulty === "Advanced"
          ? `Describe the most complex challenge you would face as a ${targetRole} in ${specialization} and how you would approach solving it at a senior level.`
          : `What are the core competencies and key skills required to excel as a ${targetRole} in the ${industryName} industry?`;
      return {
        round: `Round 1: ${roundFocus}`,
        question: fallback
      };
    }
  } catch (error) {
    console.error("Error starting mock interview:", error);
    throw new Error("Failed to start mock interview: " + error.message);
  }
}

export async function submitInterviewAnswer(track, roundIndex, question, userAnswer, experienceLevel = "Fresher") {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    // Fetch user + recent assessments for context
    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
      include: { assessments: { orderBy: { createdAt: "desc" }, take: 5 } },
    }));

    const { difficulty, skillStates } = await calculateInterviewDifficulty(userId, track);
    const targetRole     = user?.targetRole || track;
    const specialization = extractSpecialization(user?.industry);
    const industryName   = user?.industry?.split("-")?.[0]?.toUpperCase() || "Technology";

    const verifiedSkills = (skillStates || []).filter(s => s.state.startsWith("Verified")).map(s => s.name);
    const missingSkills  = (skillStates || []).filter(s => s.state === "Missing").map(s => s.name);

    // Extract weak areas from most recent interview report
    let weakAreas = [];
    const lastInterview = (user?.assessments || []).find(a => a.category?.endsWith("Interview Simulation"));
    if (lastInterview?.imprvementTip) {
      try { weakAreas = JSON.parse(lastInterview.imprvementTip).weakAreas || []; } catch {}
    }

    // Get blueprint round names from static map
    const { getBlueprintForRole } = await import("@/data/target-roles");
    const roundsList = getBlueprintForRole(targetRole, difficulty);

    const nextRoundIndex = roundIndex + 1;
    const nextRoundFocus = nextRoundIndex < 5 ? roundsList[nextRoundIndex] : "Completed";

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a senior expert interviewer for the role of "${targetRole}" in the "${industryName} / ${specialization}" sector.
      
      Candidate Profile:
      - Role: ${targetRole} | Industry: ${industryName} | Specialization: ${specialization}
      - Experience: ${user?.experienceLevel || experienceLevel} | Difficulty: ${difficulty}
      - Verified Skills: ${verifiedSkills.join(", ") || "None"}
      - Missing Skills: ${missingSkills.join(", ") || "None"}
      - Previous Weak Areas: ${weakAreas.join(", ") || "None"}
      
      Round ${roundIndex + 1} Question: "${question}"
      Candidate's Answer: "${userAnswer}"
      
      Grade the answer out of 10 for:
      - Accuracy: technical correctness relative to the "${targetRole}" role.
      - Clarity: how well-articulated and structured the explanation is.
      - Depth: how thorough and industry-relevant the response is.
      Provide constructive, role-specific feedback and a suggested improvement.
      
      ${nextRoundIndex < 5
        ? `Also generate the interview question for Round ${nextRoundIndex + 1}: "${nextRoundFocus}". The question MUST be specific to the "${targetRole}" role in "${industryName}". Do NOT ask generic tech questions for non-tech roles.`
        : `The interview is now complete. Set nextRound to null.`
      }
      
      Return ONLY this JSON format, no markdown:
      {
        "evaluation": {
          "accuracy": number,
          "clarity": number,
          "depth": number,
          "feedback": "string",
          "suggestedImprovement": "string"
        },
        "nextRound": ${nextRoundIndex < 5
          ? `{"round": "Round ${nextRoundIndex + 1}: ${nextRoundFocus}", "question": "string"}`
          : "null"}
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
      console.warn("Gemini error in submitInterviewAnswer, using fallback evaluation:", aiError.message);
      const answerLen = userAnswer.trim().length;
      let score = 5;
      let feedback = `Your answer covers the core aspects of ${targetRole} responsibilities but could go deeper on role-specific scenarios.`;
      let suggested = `Try to connect your answer more directly to real challenges faced by a ${targetRole} in the ${industryName} sector.`;

      if (answerLen < 20) {
        score = 4;
        feedback = "Your answer is too brief. A more detailed, role-specific explanation is expected.";
        suggested = `Include specific processes, tools, or regulations relevant to the ${targetRole} role.`;
      } else if (answerLen > 100) {
        score = 8;
        feedback = "Excellent response! You demonstrated solid role-specific knowledge with good clarity.";
        suggested = "Consider adding real-world examples or industry-specific edge cases to reach a perfect score.";
      }

      const fallbackNextQuestion = nextRoundIndex < 5
        ? `As a ${targetRole} in ${specialization}, describe how you would handle a complex situation in "${nextRoundFocus}".`
        : null;

      return {
        evaluation: {
          accuracy: score,
          clarity: Math.min(10, score + 1),
          depth: Math.max(0, score - 1),
          feedback,
          suggestedImprovement: suggested
        },
        nextRound: nextRoundIndex < 5 ? {
          round: `Round ${nextRoundIndex + 1}: ${nextRoundFocus}`,
          question: fallbackNextQuestion
        } : null
      };
    }
  } catch (error) {
    console.error("Error submitting interview answer:", error);
    throw new Error("Failed to evaluate answer: " + error.message);
  }
}

export async function generateFinalInterviewReport(track, roundsData) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
    }));

    if (!user) throw new Error("User not found");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Calculate average score
    let totalAccuracy = 0;
    let totalClarity = 0;
    let totalDepth = 0;
    
    roundsData.forEach((r) => {
      totalAccuracy += r.evaluation.accuracy;
      totalClarity += r.evaluation.clarity;
      totalDepth += r.evaluation.depth;
    });

    const avgAccuracy = totalAccuracy / 5;
    const avgClarity = totalClarity / 5;
    const avgDepth = totalDepth / 5;
    const overallScoreFloat = ((avgAccuracy + avgClarity + avgDepth) / 3) * 10; // scale from max 10 to percentage max 100
    const overallScore = Math.min(100, Math.round(overallScoreFloat));

    const prompt = `
      You are a senior technical hiring manager compiling a final interview report for a mock interview for "${track}".
      Based on the rounds data, compile strengths, weak areas, and a recommended 3-step learning path.
      
      Rounds Data:
      ${JSON.stringify(roundsData)}
      
      Return the response in ONLY the following JSON format without any additional notes or markdown codeblocks:
      {
        "strengths": ["strength1", "strength2"],
        "weakAreas": ["weak1", "weak2"],
        "recommendedLearningPath": ["step1", "step2", "step3"],
        "estimatedReadinessIncrease": number // a percentage increase (e.g. 12 for +12%)
      }
    `;

    let report;
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      report = JSON.parse(cleanText);
    } catch (aiError) {
      console.warn("Gemini error in generateFinalInterviewReport, returning fallback report:", aiError.message);
      report = {
        strengths: [
          `Strong understanding of foundational concepts related to ${track}.`,
          `Good articulation and clarity in structural code explanations.`
        ],
        weakAreas: [
          `Could provide deeper analysis of production edge cases, scaling bottlenecks, and optimizations.`,
          `Framework-specific integration patterns could be expanded and detailed further.`
        ],
        recommendedLearningPath: [
          `Master advanced syntax and optimization strategies in ${track}.`,
          `Build practical portfolio projects focusing on scalability and performance.`,
          `Practice Mock system design architectures and behavior scenarios.`
        ],
        estimatedReadinessIncrease: 12
      };
    }

    // Save to Assessment model
    const assessment = await withDbRetry(() => db.assessment.create({
      data: {
        UserID: user.id,
        quizScore: overallScore,
        category: `${track} Interview Simulation`,
        questions: roundsData, // contains the list of rounds
        imprvementTip: JSON.stringify(report), // contains strengths, weaknesses, learning path
      },
    }));

    return {
      assessmentId: assessment.id,
      overallScore,
      ...report
    };
  } catch (error) {
    console.error("Error generating final report:", error);
    throw new Error("Failed to generate final report: " + error.message);
  }
}

export async function getUserAssessments() {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
    }));

    if (!user) throw new Error("User not found");

    const assessments = await withDbRetry(() => db.assessment.findMany({
      where: { UserID: user.id },
      orderBy: { createdAt: "desc" },
    }));

    return assessments.map(toPlainAssessment);
  } catch (error) {
    console.error("Error fetching user assessments:", error);
    throw new Error("Failed to fetch assessments: " + error.message);
  }
}
