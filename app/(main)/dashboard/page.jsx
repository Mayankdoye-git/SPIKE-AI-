import { getIndustryInsights } from '@/actions/dashboard';
import { getUserOnboardingStatus, getUserProfile } from '@/actions/user';
import { redirect } from 'next/navigation';
import React from 'react'
import DashboardView from './_component/dashboard_view';

const IndustryInsightsPage = async() => {

  const {hasCompletedOnboarding} = await getUserOnboardingStatus();
  
  if(!hasCompletedOnboarding) {
    redirect('/onboarding');
  }
  
  const insights = await getIndustryInsights();
  const { user } = await getUserProfile();

  return (
    <div className='container mx-auto space-y-5'>
      <div className='flex items-center justify-between'>
        <h1 className='text-6xl font-bold gradient-title'>industry Insight</h1>
      </div>
      <DashboardView insights={insights} user={user}/>
    </div>
  )
}

export default IndustryInsightsPage 
