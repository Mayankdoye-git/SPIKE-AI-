"use client";

import React, { useState } from "react";
import EditProfileModal from "./edit-profile-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Link from "next/link";
import { 
  User, 
  Edit3, 
  CheckCircle, 
  Briefcase, 
  Cpu, 
  Award,
  Sparkles,
  History,
  Brain,
  ChevronRight,
  FileText,
  PenBox,
  Trophy,
  ShieldCheck,
  BookOpen,
  Lock,
  CheckCircle2,
  TrendingUp,
  Target
} from "lucide-react";

const ProfileClientWrapper = ({ 
  user, 
  industryName, 
  specializationName, 
  readiness, 
  profileCompletion,
  aiSummary,
  assessments,
  resume,
  coverLetter,
  skillChecklist,
  totalInterviews,
  highestScore,
  latestScore,
  currentTier,
  nextTier
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  // Group skill progress levels (Acquired vs In Progress vs Missing)
  const missingSkills = skillChecklist.filter(s => !s.acquired).map(s => s.name);
  const learningInProgress = missingSkills.slice(0, 2);

  // Determine current tier and milestone properties based on readiness score
  let resolvedTierName = "Beginner";
  let resolvedNextTierName = "Intermediate";
  let resolvedTargetScore = 40;
  let tierBadgeColor = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  let tierBadgeText = "🟢 Beginner";

  if (readiness >= 40 && readiness < 70) {
    resolvedTierName = "Intermediate";
    resolvedNextTierName = "Advanced";
    resolvedTargetScore = 70;
    tierBadgeColor = "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    tierBadgeText = "🟡 Intermediate";
  } else if (readiness >= 70) {
    resolvedTierName = "Advanced";
    resolvedNextTierName = "Expert";
    resolvedTargetScore = 100;
    tierBadgeColor = "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    tierBadgeText = "🔵 Advanced";
  }

  // Prepare achievements status
  const achievements = [
    {
      id: "first_interview",
      title: "First Interview",
      desc: "Completed your first dynamic mock interview simulator.",
      icon: Trophy,
      unlocked: totalInterviews > 0
    },
    {
      id: "first_quiz",
      title: "Knowledge Architect",
      desc: "Passed your first conceptual skill quiz successfully.",
      icon: BookOpen,
      unlocked: (user.skills && user.skills.length > 0)
    },
    {
      id: "ats_80_plus",
      title: "ATS Expert",
      desc: "Achieved a resume ATS optimization score above 80%.",
      icon: Award,
      unlocked: (resume?.atsScore >= 80)
    },
    {
      id: "readiness_50",
      title: "Career Ready",
      desc: "Profile career readiness score surpassed 50%.",
      icon: ShieldCheck,
      unlocked: readiness >= 50
    }
  ];

  return (
    <>
      <div className="space-y-8">
        
        {/* Section 1: Hero Section */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-black/40 backdrop-blur-xl shadow-xl">
          {/* Background decorative glow */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6 md:gap-8">
            {/* Left: Avatar & Info */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 md:gap-6 text-center sm:text-left flex-1 w-full">
              <div className="relative group shrink-0">
                <div className="absolute -inset-0.5 bg-gradient-to-tr from-primary to-violet-500 rounded-full blur opacity-30 group-hover:opacity-50 transition duration-500" />
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt={user.name || "SPIKE Candidate"}
                    className="relative w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-background"
                  />
                ) : (
                  <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-slate-100 dark:bg-slate-900 border-4 border-background flex items-center justify-center text-slate-400">
                    <User className="h-10 w-10 md:h-12 md:w-12" />
                  </div>
                )}
              </div>
              
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-xl md:text-2xl font-black text-foreground tracking-tight truncate max-w-full">
                      {user.name || "SPIKE Candidate"}
                    </h1>
                    <Badge variant="secondary" className="font-bold text-[10px] uppercase py-0.5 px-2 tracking-wide shrink-0">
                      {user.experienceLevel || "Student / Fresher"}
                    </Badge>
                    <Badge variant="outline" className={`font-extrabold text-[10px] uppercase py-0.5 px-2.5 tracking-wide shrink-0 border-none ${tierBadgeColor}`}>
                      {tierBadgeText}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground font-semibold flex items-center justify-center sm:justify-start gap-1">
                    <span className="truncate">{user.email}</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg">
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-500/5 dark:bg-white/5 py-1 px-2.5 rounded-xl border dark:border-slate-800">
                    <Cpu className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{user.targetRole || "Software Developer"} Aspirant</span>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-500/5 dark:bg-white/5 py-1 px-2.5 rounded-xl border dark:border-slate-800">
                    <Briefcase className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                    <span className="truncate">{specializationName} ({industryName})</span>
                  </div>
                </div>

                {user.bio && (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 italic max-w-xl leading-relaxed">
                    "{user.bio}"
                  </p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col gap-2 w-full sm:w-auto md:w-fit min-w-[160px] justify-center shrink-0 pt-2 sm:pt-0">
              <Button 
                onClick={() => setModalOpen(true)}
                className="w-full text-xs font-extrabold gap-1.5 px-4 py-2 text-white shadow-lg shadow-primary/20"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit Goals
              </Button>
              <Button 
                onClick={() => setModalOpen(true)}
                variant="outline" 
                className="w-full text-xs font-bold gap-1.5 px-4 py-2 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-500" /> Update Skills
              </Button>
            </div>
          </div>
        </div>

        {/* Tab Interface */}
        <Tabs defaultValue="overview" className="w-full space-y-6">
          <TabsList className="flex w-full bg-transparent border-b border-slate-200 dark:border-slate-800 rounded-none p-0 h-auto gap-0">
            {[
              { value: "overview",      label: "Overview"      },
              { value: "skills",        label: "Skills"        },
              { value: "interviews",    label: "Interviews"    },
              { value: "assets",        label: "Assets"        },
              { value: "achievements",  label: "Achievements"  },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={[
                  "relative flex-1 rounded-none border-0 bg-transparent pb-3 pt-2 text-xs sm:text-sm font-semibold text-muted-foreground",
                  "transition-colors duration-200 hover:text-foreground",
                  "data-[state=active]:text-primary data-[state=active]:font-extrabold data-[state=active]:shadow-none",
                  "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:rounded-full",
                  "after:bg-transparent data-[state=active]:after:bg-primary after:transition-all after:duration-300",
                ].join(" ")}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* OVERVIEW TAB CONTENT */}
          <TabsContent value="overview" className="space-y-6">
            
            {/* Section 2: Career Snapshot Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="flex flex-col items-center justify-center text-center space-y-1">
                  <span className="text-[32px] font-black text-primary leading-none">{readiness}%</span>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Role Readiness</span>
                </div>
              </Card>

              <Card className="border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="flex flex-col items-center justify-center text-center space-y-1">
                  <span className="text-[32px] font-black text-indigo-500 leading-none">{highestScore}%</span>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Interview Readiness</span>
                </div>
              </Card>

              <Card className="border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="flex flex-col items-center justify-center text-center space-y-1">
                  <span className="text-[32px] font-black text-emerald-500 leading-none">{profileCompletion}%</span>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Profile Completion</span>
                </div>
              </Card>

              <Card className="border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="flex flex-col items-center justify-center text-center space-y-1">
                  <span className="text-[32px] font-black text-slate-700 dark:text-slate-200 leading-none">{totalInterviews}</span>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Interviews</span>
                </div>
              </Card>
            </div>

            {/* Side-by-side Progress and Goal Trackers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Career Progress Card */}
              <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="space-y-1">
                  <span className="text-[10px] text-primary uppercase font-bold tracking-wider block">Career Progress</span>
                  <h3 className="text-base font-extrabold text-foreground">Career Journey</h3>
                </div>

                <div className="space-y-4 my-4">
                  <div className="space-y-2">
                    <Progress value={readiness} className="h-2.5" />
                    <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                      <span>{resolvedTierName}</span>
                      <span className="text-primary">{readiness}%</span>
                      <span>{resolvedNextTierName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t dark:border-slate-800/60 text-xs font-semibold text-muted-foreground">
                  <span>Current Tier: <strong className="text-foreground">{resolvedTierName}</strong></span>
                  <span>Target: <strong className="text-primary">{resolvedTargetScore}%</strong></span>
                </div>
              </Card>

              {/* Goal Tracker Card */}
              <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                <div className="space-y-1">
                  <span className="text-[10px] text-violet-500 uppercase font-bold tracking-wider block">Current Goal</span>
                  <h3 className="text-base font-extrabold text-foreground">
                    Become Job-Ready {user.targetRole || "Software Developer"}
                  </h3>
                </div>

                <div className="my-3 space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-muted-foreground">Next Action:</span>
                    <span className="text-foreground font-bold text-right truncate max-w-[200px]" title={aiSummary?.recommendedNextStep}>
                      {aiSummary?.recommendedNextStep || "Complete mock simulation rounds"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-muted-foreground">Estimated Gain:</span>
                    <Badge className="bg-emerald-500/15 text-emerald-500 border-none font-bold text-[10px] py-0 px-1.5">
                      +{aiSummary?.estimatedReadinessIncrease || 10}% Readiness
                    </Badge>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t dark:border-slate-800/60 text-xs font-semibold text-muted-foreground">
                  <span>Goal Progress: <strong className="text-foreground">{readiness}%</strong></span>
                  <span className="text-violet-500 flex items-center gap-0.5">Active Track <Target className="h-3.5 w-3.5" /></span>
                </div>
              </Card>

            </div>

            {/* Section 3: Compressed AI Coach Summary Card (2x2 Grid) */}
            {aiSummary && (
              <Card className="border border-violet-100 dark:border-violet-950/80 bg-gradient-to-br from-violet-500/5 to-transparent shadow-md rounded-3xl overflow-hidden">
                <CardHeader className="pb-3 border-b dark:border-slate-800/50">
                  <CardTitle className="text-base font-extrabold flex items-center gap-2 text-foreground">
                    <Sparkles className="h-5 w-5 text-violet-500" /> AI Coach Summary
                  </CardTitle>
                  <CardDescription className="text-xs">Dynamic insights tailored to your active career milestones</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed mb-2">
                    {aiSummary.summaryText}
                  </p>

                  {/* Compressed 2x2 Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 bg-white/20 dark:bg-slate-900/20 p-3 rounded-2xl border dark:border-slate-800/40">
                      <span className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wide block">Strength</span>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {aiSummary.strengths?.[0] || "Python Fundamentals"}
                      </p>
                    </div>

                    <div className="space-y-1 bg-white/20 dark:bg-slate-900/20 p-3 rounded-2xl border dark:border-slate-800/40">
                      <span className="text-[10px] text-amber-500 font-extrabold uppercase tracking-wide block">Focus Area</span>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {aiSummary.focusAreas?.[0] || "TensorFlow"}
                      </p>
                    </div>

                    <div className="space-y-1 bg-white/20 dark:bg-slate-900/20 p-3 rounded-2xl border dark:border-slate-800/40 sm:col-span-1">
                      <span className="text-[10px] text-primary font-extrabold uppercase tracking-wide block">Next Action</span>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {aiSummary.recommendedNextStep || "Complete skill quizzes"}
                      </p>
                    </div>

                    <div className="space-y-1 bg-white/20 dark:bg-slate-900/20 p-3 rounded-2xl border dark:border-slate-800/40 sm:col-span-1">
                      <span className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wide block">Potential Gain</span>
                      <p className="text-xs font-bold text-emerald-500">
                        +{aiSummary.estimatedReadinessIncrease}% Readiness
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* SKILLS TAB CONTENT */}
          <TabsContent value="skills">
            {/* Section 4: Skill Roadmap (Merged Skills Inventory & Roadmaps) */}
            <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              <div>
                <CardTitle className="text-lg font-bold">Skills Progress Roadmap</CardTitle>
                <CardDescription className="text-xs">
                  Interactive checklist and status groups for target role: <strong className="text-foreground">{user.targetRole || "Software Developer"}</strong>
                </CardDescription>
              </div>

              <div className="space-y-4">
                {skillChecklist.map((skill, index) => {
                  let progressVal = 0;
                  let statusText = "Missing";
                  let badgeClass = "text-slate-400 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800";
                  
                  if (skill.acquired) {
                    progressVal = 100;
                    statusText = "Acquired";
                    badgeClass = "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
                  } else if (learningInProgress.includes(skill.name)) {
                    progressVal = learningInProgress.indexOf(skill.name) === 0 ? 40 : 15;
                    statusText = `In Progress`;
                    badgeClass = "text-primary bg-primary/10 border-primary/20";
                  }

                  return (
                    <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 bg-slate-500/5 dark:bg-slate-900/20 border dark:border-slate-800/60 rounded-2xl gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {skill.acquired ? (
                          <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400 flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-800">
                            <span className="text-[10px] font-bold">{index + 1}</span>
                          </div>
                        )}
                        <span className="text-xs font-extrabold text-foreground truncate">{skill.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 w-full sm:w-auto min-w-[200px] justify-between sm:justify-end">
                        <div className="flex-1 sm:w-28 space-y-1">
                          <Progress value={progressVal} className="h-1.5" />
                          <div className="flex justify-between text-[9px] text-muted-foreground font-semibold leading-none">
                            <span>Progress</span>
                            <span>{progressVal}%</span>
                          </div>
                        </div>
                        <Badge variant="outline" className={`text-[9px] uppercase font-bold tracking-wider py-0.5 px-2 shrink-0 ${badgeClass}`}>
                          {statusText}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* INTERVIEWS TAB CONTENT */}
          <TabsContent value="interviews" className="space-y-6">
            {/* Section 5: Interview Progress */}
            <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <CardHeader className="pb-3 border-b dark:border-slate-800">
                <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" /> Interview Journey Logs
                </CardTitle>
                <CardDescription className="text-xs">Summary details from past simulated technical rounds</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                
                {/* Stats grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  <div className="p-3 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Attempts</span>
                    <span className="text-2xl font-black text-foreground">{totalInterviews}</span>
                  </div>
                  <div className="p-3 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Highest Score</span>
                    <span className="text-2xl font-black text-foreground">{Math.round(highestScore)}%</span>
                  </div>
                  <div className="p-3 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Latest Score</span>
                    <span className="text-2xl font-black text-foreground">{Math.round(latestScore)}%</span>
                  </div>
                  <div className="p-3 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Current Tier</span>
                    <span className="text-xs font-black text-primary uppercase block py-1.5">{currentTier}</span>
                  </div>
                  <div className="p-3 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Next Goal</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase block py-2">{nextTier}</span>
                  </div>
                </div>

                {/* History Table */}
                <div className="space-y-2 pt-2">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Sessions Log</span>
                  {totalInterviews > 0 ? (
                    <div className="border dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 bg-background/30 overflow-hidden">
                      {assessments.map((a) => {
                        const trackName = a.category.replace(" Interview Simulation", "");
                        const formattedDate = new Date(a.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        });
                        
                        return (
                          <div key={a.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 gap-3 hover:bg-slate-500/5 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary/10 text-primary rounded-xl shrink-0">
                                <Brain className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-foreground">{trackName}</p>
                                <span className="text-[10px] text-muted-foreground">{formattedDate}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                              <div className="text-left sm:text-right">
                                <span className="text-[8px] text-slate-400 uppercase block font-bold">Match Score</span>
                                <span className="text-xs font-black text-foreground">{Math.round(a.quizScore)}%</span>
                              </div>
                              <Link href={`/interview?viewAssessmentId=${a.id}`}>
                                <Button variant="outline" size="sm" className="text-[10px] font-bold h-7 py-0 px-2.5 gap-1">
                                  View Report <ChevronRight className="h-3 w-3" />
                                </Button>
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-2xl">
                      No mock interview simulations recorded yet. Launch the Interview Prep simulator to begin.
                    </div>
                  )}
                </div>

              </CardContent>
            </Card>
          </TabsContent>

          {/* ASSETS TAB CONTENT */}
          <TabsContent value="assets">
            {/* Section 7: Career Assets */}
            <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              <div>
                <CardTitle className="text-lg font-bold">Growth Tools Career Assets</CardTitle>
                <CardDescription className="text-xs">Professional documents generated and managed inside SPIKE AI</CardDescription>
              </div>

              <div className="grid grid-cols-3 gap-4 py-2">
                <div className="p-4 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Resume Created</span>
                  <span className="text-2xl font-black text-foreground">{resume ? "1" : "0"}</span>
                </div>
                <div className="p-4 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Cover Letters</span>
                  <span className="text-2xl font-black text-foreground">{coverLetter ? "1" : "0"}</span>
                </div>
                <div className="p-4 bg-slate-500/5 border dark:border-slate-800 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Last Update</span>
                  <span className="text-xs font-black text-foreground block truncate py-1">
                    {resume ? new Date(resume.updatedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Never"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/resume" className="flex-1">
                  <Button variant="outline" className="w-full text-xs font-bold gap-1 px-4 py-2.5 border-slate-200 dark:border-slate-800 hover:bg-slate-50">
                    <FileText className="h-4 w-4" /> Open Resume Builder
                  </Button>
                </Link>
                <Link href="/ai-cover-letter" className="flex-1">
                  <Button variant="outline" className="w-full text-xs font-bold gap-1 px-4 py-2.5 border-slate-200 dark:border-slate-800 hover:bg-slate-50">
                    <PenBox className="h-4 w-4" /> Open Cover Letter Builder
                  </Button>
                </Link>
              </div>
            </Card>
          </TabsContent>

          {/* ACHIEVEMENTS TAB CONTENT */}
          <TabsContent value="achievements">
            {/* Section 6: Achievements Badges */}
            <Card className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              <div>
                <CardTitle className="text-lg font-bold">Unlocked Badges & Credentials</CardTitle>
                <CardDescription className="text-xs">Dynamic proof of your active growth milestones</CardDescription>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {achievements.map((ach) => {
                  const IconComponent = ach.icon;
                  return (
                    <div 
                      key={ach.id} 
                      className={`flex flex-col items-center text-center p-4 border rounded-2xl transition-all relative ${
                        ach.unlocked 
                          ? "bg-gradient-to-b from-primary/5 to-transparent border-primary/20 shadow-sm" 
                          : "bg-slate-500/5 border-slate-200 dark:border-slate-800 opacity-55 grayscale"
                      }`}
                    >
                      {/* Unlocked status badge */}
                      {!ach.unlocked && (
                        <div className="absolute top-2 right-2 text-slate-400">
                          <Lock className="h-3.5 w-3.5" />
                        </div>
                      )}
                      
                      <div className={`p-4 rounded-full mb-3 shrink-0 ${
                        ach.unlocked 
                          ? "bg-primary/15 text-primary shadow-inner" 
                          : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                      }`}>
                        <IconComponent className="h-6 w-6" />
                      </div>

                      <span className="text-xs font-black text-foreground mb-1 leading-snug">
                        {ach.unlocked ? "🏆" : "🔒"} {ach.title}
                      </span>
                      
                      <p className="text-[10px] text-muted-foreground leading-normal max-w-[120px]">
                        {ach.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

        </Tabs>

      </div>

      <EditProfileModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        user={user} 
      />
    </>
  );
};

export default ProfileClientWrapper;
