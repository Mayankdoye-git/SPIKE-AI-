import { getUserOnboardingStatus } from '@/actions/user';
import { industries } from '@/data/industries';
import { redirect } from 'next/navigation';
import OnboardingForm from './_components/onboarding-form';

const OnboardingPage = async () => {
  const {hasCompletedOnboarding, error} = await getUserOnboardingStatus();
  
  // If there's a database error, still show onboarding
  if (error) {
    console.log("Database error in onboarding, proceeding with onboarding form");
  }
  
  if(hasCompletedOnboarding && !error) {
    redirect('/dashboard');
  }
  
  return ( 
    <main>
      <OnboardingForm industries = {industries}/>
    </main>
  )
};

export default OnboardingPage