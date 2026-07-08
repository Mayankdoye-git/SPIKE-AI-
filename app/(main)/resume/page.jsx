import { getUserOnboardingStatus, getUserProfile } from "@/actions/user";
import { getResumes, createResume, getResumeDetails } from "@/actions/resume";
import { redirect } from "next/navigation";
import ResumeStudio from "./_components/resume-studio";

export default async function ResumePage() {
  const { hasCompletedOnboarding } = await getUserOnboardingStatus();

  if (!hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  const profileResponse = await getUserProfile();
  
  let resumes = await getResumes();
  if (resumes.length === 0) {
    await createResume("Untitled Resume", profileResponse?.user?.targetRole || "");
    resumes = await getResumes();
  }
  
  const resume = await getResumeDetails(resumes[0].id);

  return (
    <div className="w-full h-full bg-background">
      <ResumeStudio initialResume={resume} userProfile={profileResponse?.user} />
    </div>
  );
}
