import React from 'react';
import { redirect } from 'next/navigation';
import { getUserOnboardingStatus, getUserProfile } from '@/actions/user';
import SkillQuiz from './_components/skill-quiz';

const SkillQuizPage = async ({ searchParams }) => {
  const { hasCompletedOnboarding } = await getUserOnboardingStatus();

  if (!hasCompletedOnboarding) {
    redirect('/onboarding');
  }

  const resolvedParams = await searchParams;
  const skill = resolvedParams?.skill || "";

  if (!skill) {
    redirect('/dashboard');
  }

  const { user } = await getUserProfile();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <SkillQuiz user={user} skill={skill} />
      </div>
    </div>
  );
};

export default SkillQuizPage;
