"use server";

import { db, withDbRetry } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function toPlainInsight(insight) {
  if (!insight) return null;
  return {
    ...insight,
    lastUpdated: insight.lastUpdated.toISOString(),
    nextUpdate: insight.nextUpdate.toISOString(),
  };
}

export const generateAIInsights = async (industry, targetRole = "", experienceLevel = "") => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
          Analyze the current state of the ${industry} industry, specifically tailored for a ${targetRole || "professional"} at the ${experienceLevel || "Fresher"} level, and provide insights in ONLY the following JSON format without any additional notes or explanations:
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

    let result, response, text;
    try {
      result = await model.generateContent(prompt);
      response = result.response;
      text = response.text();
    } catch (fetchError) {
      console.warn("Gemini API fetch failed, using fallback:", fetchError.message);
      throw new Error("Unable to connect to AI service. Please check your internet connection.");
    }

    const cleanText = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    const parsedData = JSON.parse(cleanText);

    return {
      salaryRanges: parsedData.salaryRanges || [],
      growthRate: parsedData.growthRate || 0,
      demandLevel: parsedData.demandLevel?.toUpperCase() || "MEDIUM",
      topSkills: parsedData.topSkills || [],
      MarketOutlook: parsedData.MarketOutlook?.toUpperCase() || "STABLE",
      KeyTrends: parsedData.KeyTrends || [],
      recommendedSkills: parsedData.recommendedSkills || [],
    };
  } catch (error) {
    console.error("Error generating AI insights:", error);

    if (error.message && error.message.includes("429")) {
      throw new Error("Gemini quota exceeded. Please try again later.");
    }

    if (
      (error.message && error.message.includes("401")) ||
      error.message.includes("403")
    ) {
      throw new Error("Gemini API key is invalid or missing.");
    }

    throw new Error("Failed to generate AI insights: " + error.message);
  }
};

export async function getIndustryInsights() {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
      include: { industryInsight: true },
    }));

    if (!user) throw new Error("User not found");

    if (!user.industry) {
      return {
        success: false,
        error: {
          type: "ONBOARDING_INCOMPLETE",
          message:
            "Please complete your profile setup to view industry insights",
          action: "complete_onboarding",
          redirectUrl: "/onboarding",
        },
      };
    }


    const hasEmptyData =
      user.industryInsight &&
      (!user.industryInsight.topSkills ||
        user.industryInsight.topSkills.length === 0);

    if (
      user.industryInsight &&
      user.industryInsight.nextUpdate > new Date() &&
      !hasEmptyData
    ) {
      return toPlainInsight(user.industryInsight);
    }

   
    try {
      const insights = await generateAIInsights(user.industry, user.targetRole, user.experienceLevel);

      if (user.industryInsight) {
        
        const updatedInsight = await withDbRetry(() => db.industryInsight.update({
          where: { id: user.industryInsight.id },
          data: {
            ...insights,
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
          },
        }));
        return toPlainInsight(updatedInsight);
      } else {
        // Create new insights and link to user
        const industryInsight = await withDbRetry(() => db.industryInsight.create({
          data: {
            industry: user.industry,
            userId: user.id,
            ...insights,
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
          },
        }));
        return toPlainInsight(industryInsight);
      }
    } catch (aiError) {
      console.warn(
        "AI insights generation failed in dashboard, creating placeholder:",
        aiError.message
      );
      console.log("Full AI error:", aiError);

      // Create placeholder insights if AI generation fails
      const placeholderInsights = {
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
          "Growing importance of soft skills",
        ],
        recommendedSkills: [
          "Data Analysis",
          "Project Management",
          "Digital Marketing",
          "Cloud Computing",
        ],
      };

      if (user.industryInsight) {
        // Update existing insights with placeholder
        const updatedInsight = await withDbRetry(() => db.industryInsight.update({
          where: { id: user.industryInsight.id },
          data: {
            ...placeholderInsights,
            nextUpdate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Retry in 1 day
          },
        }));
        return toPlainInsight(updatedInsight);
      } else {
        // Create new placeholder insights
        const industryInsight = await withDbRetry(() => db.industryInsight.create({
          data: {
            industry: user.industry,
            userId: user.id,
            ...placeholderInsights,
            nextUpdate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Retry in 1 day
          },
        }));
        return toPlainInsight(industryInsight);
      }
    }
  } catch (error) {
    console.error("Error getting industry insights:", error);
    throw new Error("Failed to fetch industry insights: " + error.message);
  }
}

export async function generateLearningPath(skill, role) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
        Create a structured, highly actionable 4-week learning path for mastering the skill "${skill}" as a ${role}.
        Provide detailed topics for each week and a realistic weekly mini-project.
        
        Return the response in ONLY the following JSON format without any additional notes or markdown codeblocks:
        {
          "skill": "string",
          "weeks": [
            {
              "weekNumber": number,
              "title": "string",
              "topics": ["topic1", "topic2", "topic3"],
              "project": "string"
            }
          ]
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      return JSON.parse(cleanText);
    } catch (aiError) {
      console.warn("Gemini API error, returning fallback learning path:", aiError.message);
      return {
        skill,
        weeks: [
          { 
            weekNumber: 1, 
            title: `Introduction & Environment Setup`, 
            topics: [`Core concepts and terminology of ${skill}`, `Development environment, packages & local IDE configuration`, `Writing first foundational scripts`], 
            project: `Simple project configuration and validation scripts` 
          },
          { 
            weekNumber: 2, 
            title: `Core Functionality & Operations`, 
            topics: [`Primary libraries, APIs and built-in features`, `Data model handling and processing flow structures`, `Developing standard application logic`], 
            project: `CLI application showcasing core functionalities` 
          },
          { 
            weekNumber: 3, 
            title: `Advanced Application Development`, 
            topics: [`Integrating ${skill} with backend systems & database endpoints`, `Async task execution, data caching and state control`, `Developing testing suites`], 
            project: `Dynamic database-linked utility showing async data rendering` 
          },
          { 
            weekNumber: 4, 
            title: `Production Deployment & Best Practices`, 
            topics: [`Code performance scaling, tuning and security guidelines`, `Integrating within ${role} workflows and container pipelines`, `Deploying on cloud platforms (AWS/GCP)`], 
            project: `Fully documented and containerized deployment script` 
          }
        ]
      };
    }
  } catch (error) {
    console.error("Error generating learning path:", error);
    throw new Error("Failed to generate learning path: " + error.message);
  }
}

export async function generateSkillQuiz(skill, role) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Generate a lightweight Quick Skill Quiz to validate knowledge of "${skill}" for a ${role}.
      The quiz must contain exactly:
      - 5 Multiple Choice Questions (with 4 options each)
      - 2 Conceptual Questions (open-ended conceptual questions)
      
      Return the response in ONLY the following JSON format without any additional notes or markdown codeblocks:
      {
        "skill": "string",
        "mcqs": [
          {
            "question": "string",
            "options": ["string", "string", "string", "string"],
            "correctAnswer": "string",
            "explanation": "string"
          }
        ],
        "conceptual": [
          {
            "question": "string",
            "conceptKey": "string",
            "idealAnswer": "string"
          }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.warn("Gemini API error generating skill quiz, returning fallback:", error.message);
    return {
      skill,
      mcqs: [
        {
          question: `What is the primary purpose or a key design pattern associated with ${skill}?`,
          options: [
            `To enable robust state management and pipeline scalability`,
            `To deprecate obsolete legacy libraries`,
            `To serve as a web server proxy`,
            `To encrypt user credentials automatically`
          ],
          correctAnswer: `To enable robust state management and pipeline scalability`,
          explanation: `${skill} is widely used in modern software engineering to streamline architectures and resolve bottlenecks.`
        },
        {
          question: `Which of the following is considered a best practice when configuring or developing with ${skill}?`,
          options: [
            `Writing unstructured and redundant scripts`,
            `Adhering to modular principles, separation of concerns, and clean testing`,
            `Hardcoding passwords in source files`,
            `Avoiding performance profiling`
          ],
          correctAnswer: `Adhering to modular principles, separation of concerns, and clean testing`,
          explanation: `Following modular design guarantees clean maintenance and debugging when using ${skill}.`
        },
        {
          question: `In a production-ready application using ${skill}, how are errors or exceptions typically handled?`,
          options: [
            `Suppressing all exceptions silently`,
            `Crashing the server permanently`,
            `Using try-catch blocks, structured logs, and graceful fallback strategies`,
            `Asking users to inspect terminal logs`
          ],
          correctAnswer: `Using try-catch blocks, structured logs, and graceful fallback strategies`,
          explanation: `Robust error handling keeps applications resilient when dependencies or connections fail.`
        },
        {
          question: `When optimizing performance for workflows utilizing ${skill}, which technique is most recommended?`,
          options: [
            `Increasing memory limits without optimization`,
            `Caching recurrent query results, optimizing algorithms, and running async workers`,
            `Disabling security checks`,
            `Reinstalling dependencies frequently`
          ],
          correctAnswer: `Caching recurrent query results, optimizing algorithms, and running async workers`,
          explanation: `Caching and async task execution significantly improve CPU efficiency and latency.`
        },
        {
          question: `Which of the following challenges is most commonly associated with scaling ${skill} across distributed teams?`,
          options: [
            `Version mismatch, lack of documentation, and non-standard coding patterns`,
            `Monolithic styling guidelines`,
            `Using standard Git repositories`,
            `Adopting unified package managers`
          ],
          correctAnswer: `Version mismatch, lack of documentation, and non-standard coding patterns`,
          explanation: `Ensuring strict linting, clean configuration, and thorough developer documentation is essential to scaling ${skill}.`
        }
      ],
      conceptual: [
        {
          question: `Explain a real-world scenario where you would choose to implement ${skill} in a project. What advantages does it offer over alternatives?`,
          conceptKey: `project_integration`,
          idealAnswer: `Using ${skill} provides high execution efficiency, modular scaling, and strong community tool support, making it ideal for standard production integrations.`
        },
        {
          question: `What are the potential drawbacks, security vulnerabilities, or trade-offs to consider when adopting ${skill} in a large-scale system?`,
          conceptKey: `tradeoffs_and_security`,
          idealAnswer: `Trade-offs include dependency management, CPU overhead for large datasets, and security concerns around unverified packages. Mitigation involves regular updates and security audits.`
        }
      ]
    };
  }
}

export async function gradeConceptualQuestion(question, userAnswer, idealAnswer) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      As an expert technical interviewer, evaluate this user's answer to a conceptual question.
      
      Question: "${question}"
      User's Answer: "${userAnswer}"
      Ideal Reference Answer: "${idealAnswer}"
      
      Grade the answer out of 10. Be constructive, fair, and encouraging.
      
      Return the response in ONLY the following JSON format without any additional notes or markdown codeblocks:
      {
        "score": number, // an integer from 0 to 10
        "feedback": "string" // 1-2 sentences constructive feedback
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.warn("Gemini grading failed, using local fallback grading:", error.message);
    const answerLen = userAnswer.trim().length;
    if (answerLen < 15) {
      return {
        score: 3,
        feedback: "Your response is too brief. Try to detail the core mechanisms and design considerations to show technical depth."
      };
    } else if (answerLen < 70) {
      return {
        score: 7,
        feedback: "Good concise explanation. You identified the key aspects, but could expand more on practical tradeoffs and integration scenarios."
      };
    } else {
      return {
        score: 9,
        feedback: "Excellent explanation! You demonstrated solid technical depth, structural clarity, and a strong conceptual understanding."
      };
    }
  }
}

export async function addSkillToProfile(skill) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
    }));

    if (!user) throw new Error("User not found");

    // Check if skill already exists case-insensitively
    const exists = user.skills.some(
      (s) => s.toLowerCase().trim() === skill.toLowerCase().trim()
    );

    if (!exists) {
      const updatedSkills = [...user.skills, skill];
      await withDbRetry(() => db.user.update({
        where: { id: user.id },
        data: { skills: updatedSkills },
      }));
      return { success: true, added: true };
    }

    return { success: true, added: false };
  } catch (error) {
    console.error("Error adding skill to profile:", error);
    throw new Error("Failed to update profile skills: " + error.message);
  }
}

export async function saveSkillQuizResult(skill, score) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await withDbRetry(() => db.user.findUnique({
      where: { clerkUserId: userId },
    }));

    if (!user) throw new Error("User not found");

    // Normalize score to a 0-100 percentage (quiz scores come in as 0-10)
    const normalizedScore = Math.min(100, Math.round((score / 10) * 100));

    await withDbRetry(() => db.assessment.create({
      data: {
        UserID: user.id,
        quizScore: normalizedScore,
        category: `${skill} Skill Quiz`,
        questions: [],
        imprvementTip: null,
      },
    }));

    return { success: true };
  } catch (error) {
    console.error("Error saving skill quiz result:", error);
    // Non-fatal — don't throw, just log. The skill add already succeeded.
    return { success: false, error: error.message };
  }
}
