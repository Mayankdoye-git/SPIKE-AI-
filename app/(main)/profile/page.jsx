import React from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserProfile, getAICareerSummary } from "@/actions/user";
import { getUserAssessments, getPersonalizedInterviewConfig } from "@/actions/interview";
import { getResumes } from "@/actions/resume";
import { getCoverLetter } from "@/actions/cover-letter";
import { getSkillsForRole } from "@/data/target-roles";
import { industries } from "@/data/industries";
import ProfileClientWrapper from "./_components/profile-client-wrapper";

// Helper to get industry name and specialization
const getIndustryDetails = (userIndustryId) => {
  if (!userIndustryId) return { industryName: "N/A", specializationName: "N/A" };
  for (const ind of industries) {
    if (userIndustryId.startsWith(ind.id + "-")) {
      const subSlug = userIndustryId.substring(ind.id.length + 1);
      const matchedSub = ind.subIndustries.find(
        (sub) => sub.toLowerCase().replace(/ /g, "-") === subSlug
      );
      return {
        industryName: ind.name,
        specializationName: matchedSub || subSlug.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())
      };
    }
  }
  const parts = userIndustryId.split("-");
  const indPart = parts[0] ? parts[0].toUpperCase() : "N/A";
  const specPart = parts.slice(1).join(" ").replace(/\b\w/g, c => c.toUpperCase());
  return {
    industryName: indPart,
    specializationName: specPart || "N/A"
  };
};

const ProfilePage = async () => {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  // Fetch all dashboard requirements in parallel
  const [
    profileResponse,
    assessments,
    resumes,
    coverLetter,
    aiSummary
  ] = await Promise.all([
    getUserProfile(),
    getUserAssessments(),
    getResumes(),
    getCoverLetter(),
    getAICareerSummary()
  ]);

  const user = profileResponse?.user;
  if (!user) {
    redirect("/onboarding");
  }

  // Fetch adaptive configuration
  const config = user.targetRole ? await getPersonalizedInterviewConfig(user.targetRole) : null;

  // Resolve industry details
  const { industryName, specializationName } = getIndustryDetails(user.industry);

  // Profile completion calculation
  let profileCompletion = 0;
  if (user.industry) profileCompletion += 20;
  if (user.targetRole) profileCompletion += 20;
  if (user.experienceLevel) profileCompletion += 20;
  if (user.skills && user.skills.length > 0) profileCompletion += 20;
  if (user.bio && user.bio.trim() !== "") profileCompletion += 20;

  // Resolve skills checklist & status groups
  const targetRole = user.targetRole || "Software Developer";
  const requiredSkills = getSkillsForRole(targetRole);
  const userSkills = user.skills || [];
  
  const skillChecklist = requiredSkills.map((skill) => {
    const hasSkill = userSkills.some(
      (us) => us.toLowerCase().trim() === skill.toLowerCase().trim() ||
              us.toLowerCase().trim().includes(skill.toLowerCase().trim()) ||
              skill.toLowerCase().trim().includes(us.toLowerCase().trim())
    );
    return { name: skill, acquired: hasSkill };
  });

  // Interview Journey metrics
  const totalInterviews = assessments.length;
  const highestScore = totalInterviews > 0 ? Math.max(...assessments.map(a => a.quizScore)) : 0;
  const latestScore = totalInterviews > 0 ? assessments[0].quizScore : 0;
  const currentTier = config?.difficulty || "Beginner";
  
  let nextTier = "Intermediate Tier";
  if (currentTier === "Intermediate") nextTier = "Advanced Tier";
  else if (currentTier === "Advanced") nextTier = "Expert Mastery";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <ProfileClientWrapper 
          user={user} 
          industryName={industryName}
          specializationName={specializationName}
          readiness={config?.readiness || 0}
          profileCompletion={profileCompletion}
          aiSummary={aiSummary}
          config={config}
          assessments={assessments}
          resume={resumes?.[0]}
          coverLetter={coverLetter}
          skillChecklist={skillChecklist}
          totalInterviews={totalInterviews}
          highestScore={highestScore}
          latestScore={latestScore}
          currentTier={currentTier}
          nextTier={nextTier}
        />
      </div>
    </div>
  );
};

export default ProfilePage;
