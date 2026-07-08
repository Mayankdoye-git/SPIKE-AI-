import React from 'react';

import { getCoverLetter } from "@/actions/cover-letter";
import { getResumes } from "@/actions/resume";
import { getUserOnboardingStatus, getUserProfile } from "@/actions/user";
import { redirect } from "next/navigation";
import CoverLetterBuilder from "./_components/cover-letter-builder";

export default async function AICoverLettersPage() {
  const { hasCompletedOnboarding } = await getUserOnboardingStatus();

  if (!hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  const [coverLetter, resumes, profileResponse] = await Promise.all([
    getCoverLetter(),
    getResumes(),
    getUserProfile(),
  ]);

  return (
    <div className="mx-auto max-w-7xl">
      <CoverLetterBuilder 
        initialLetter={coverLetter} 
        activeResume={resumes[0]} 
        user={profileResponse?.user}
      />
    </div>
  );
}
