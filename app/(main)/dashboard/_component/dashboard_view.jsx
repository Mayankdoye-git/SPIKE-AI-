"use client";

import {
  LineChart,
  TrendingDown,
  TrendingUp,
  Briefcase,
  Target,
  BriefcaseIcon,
  Brain,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Edit2,
  Clock,
  ArrowRight,
  Gauge,
  CheckSquare,
  ListTodo,
  Info,
  ChevronDown,
  ChevronRight,
  Loader2,
  Check,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { industries } from "@/data/industries";
import { getSkillsForRole, getSkillMetadata } from "@/data/target-roles";
import { generateLearningPath } from "@/actions/dashboard";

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

const getNextMilestone = (role, experienceLevel) => {
  const level = experienceLevel?.toLowerCase() || "fresher";
  if (level.includes("student") || level.includes("fresher")) {
    return `Junior ${role}`;
  } else if (level.includes("0-2") || level.includes("0–2")) {
    return role;
  } else if (level.includes("2-5") || level.includes("2–5")) {
    return `Senior ${role}`;
  } else {
    return `${role} Architect / Lead`;
  }
};

const DashboardView = ({ insights, user }) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [expandedSkillIndex, setExpandedSkillIndex] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [loadingPath, setLoadingPath] = useState(false);

  const { specializationName } = getIndustryDetails(user?.industry);
  const targetRole = user?.targetRole || "Software Engineer";
  const requiredSkills = getSkillsForRole(targetRole);

  const userSkills = user?.skills || [];
  const normalizedUserSkills = userSkills.map((s) => s.toLowerCase().trim());

  // Skills acquired are elements of requiredSkills that match the user's skills
  const youHave = requiredSkills.filter((skill) =>
    normalizedUserSkills.some(
      (userSkill) =>
        userSkill.includes(skill.toLowerCase().trim()) ||
        skill.toLowerCase().trim().includes(userSkill)
    )
  );

  // Missing skills in order
  const missing = requiredSkills.filter((skill) => !youHave.includes(skill));
  const recommendedNext = missing[0] || "None (All skills acquired!)";
  const recMetadata = getSkillMetadata(recommendedNext);

  // Consistent Readiness Score: Match acquired skill ratio (e.g. 1/8 skills = 13%)
  const readinessScore = Math.round((youHave.length / Math.max(requiredSkills.length, 1)) * 100);

  const nextMilestone = getNextMilestone(targetRole, user?.experienceLevel);

  // Market Demand details
  const demandVal = insights?.demandLevel || "MEDIUM";
  const marketOutlookVal = insights?.MarketOutlook || insights?.marketOutlook || "STABLE";

  // Growth rate formatting
  const growthRateStr = insights?.growthRate ? `+${insights.growthRate.toFixed(1)}%` : "+5.2%";

  // Find base salary median for calculations
  const targetSalaryObj =
    (insights?.salaryRanges || []).find(
      (r) =>
        r.role.toLowerCase().includes(targetRole.toLowerCase()) ||
        targetRole.toLowerCase().includes(r.role.toLowerCase())
    ) ||
    (insights?.salaryRanges || []).find(
      (r) =>
        r.role.toLowerCase().includes("engineer") ||
        r.role.toLowerCase().includes("developer")
    ) ||
    (insights?.salaryRanges || [])[0];

  const baseMedianLPA = targetSalaryObj?.median ? targetSalaryObj.median / 10000 : 12.5;

  // Generate Salary Progression
  const salaryProgression = [
    { title: "Intern", salary: `₹${(baseMedianLPA * 0.35).toFixed(1)} - ₹${(baseMedianLPA * 0.5).toFixed(1)} LPA`, min: baseMedianLPA * 0.35, max: baseMedianLPA * 0.5, median: baseMedianLPA * 0.42, exp: "0-1 yrs" },
    { title: `Junior ${targetRole}`, salary: `₹${(baseMedianLPA * 0.65).toFixed(1)} - ₹${(baseMedianLPA * 0.95).toFixed(1)} LPA`, min: baseMedianLPA * 0.65, max: baseMedianLPA * 0.95, median: baseMedianLPA * 0.8, exp: "1-2 yrs" },
    { title: targetRole, salary: `₹${(baseMedianLPA * 1.0).toFixed(1)} - ₹${(baseMedianLPA * 1.5).toFixed(1)} LPA`, min: baseMedianLPA * 1.0, max: baseMedianLPA * 1.5, median: baseMedianLPA * 1.25, exp: "2-5 yrs" },
    { title: `Senior ${targetRole}`, salary: `₹${(baseMedianLPA * 1.6).toFixed(1)} - ₹${(baseMedianLPA * 2.3).toFixed(1)} LPA`, min: baseMedianLPA * 1.6, max: baseMedianLPA * 2.3, median: baseMedianLPA * 1.95, exp: "5-8 yrs" },
    { title: `Lead/Architect`, salary: `₹${(baseMedianLPA * 2.4).toFixed(1)} - ₹${(baseMedianLPA * 3.5).toFixed(1)} LPA`, min: baseMedianLPA * 2.4, max: baseMedianLPA * 3.5, median: baseMedianLPA * 2.95, exp: "8+ yrs" }
  ];

  const salaryData = salaryProgression.map((prog) => ({
    name: prog.title.length > 18 ? prog.title.substring(0, 15) + "..." : prog.title,
    min: Number(prog.min.toFixed(1)),
    max: Number(prog.max.toFixed(1)),
    median: Number(prog.median.toFixed(1)),
    rawRange: prog.salary,
    exp: prog.exp
  }));

  const getDemandLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case "high":
        return "bg-green-200 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "medium":
        return "bg-yellow-200 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "low":
        return "bg-red-200 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const getMarketOutlookColor = (outlook) => {
    switch (outlook?.toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "stable":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const outlookData = getMarketOutlookColor(marketOutlookVal);
  const OutlookIcon = outlookData.icon;
  const outlookColor = outlookData.color;

  const lastUpdateDate = insights?.updatedAt
    ? format(new Date(insights.updatedAt), "dd/MM/yyyy")
    : format(new Date(), "dd/MM/yyyy");

  const nextUpdateDistance = insights?.nextUpdate
    ? formatDistanceToNow(new Date(insights.nextUpdate), { addSuffix: true })
    : "Soon";

  // Learn Resource Click Action (calls Gemini to generate learning path)
  const handleLearnResource = async (skill) => {
    setLoadingPath(true);
    setSelectedPath({ skill, weeks: [] }); // Open loading modal immediately
    try {
      const path = await generateLearningPath(skill, targetRole);
      setSelectedPath(path);
    } catch (error) {
      console.error("Error generating learning path:", error);
      toast.error("Failed to generate learning path. Please try again.");
      setSelectedPath(null);
    } finally {
      setLoadingPath(false);
    }
  };

  // Today's Mission details
  const realSkillImpact = Math.round(100 / Math.max(requiredSkills.length, 1));
  const todaysGoal = missing.length > 0 ? {
    title: `Master ${missing[0]} Basics`,
    desc: `Review fundamental concepts of ${missing[0]} and write a simple practical script.`,
    duration: "45 mins",
    impact: `+${realSkillImpact}% Readiness Score`,
    actionText: "Start Learning",
    skill: missing[0],
    isMock: false
  } : {
    title: "Technical Interview Prep",
    desc: "You match all required core skills! Simulate a real-world interview to keep your knowledge fresh.",
    duration: "15 mins",
    impact: "Maintain 100% Readiness",
    actionText: "Launch Interview Prep",
    skill: null,
    isMock: true
  };

  return (
    <div className="space-y-6 p-6">
      {/* Premium Hero Section */}
      <div className="flex flex-col gap-6 bg-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden border border-slate-800 transition-all duration-300 hover:shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        {/* Top bar of Hero */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div>
            <Badge className="bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 border-none mb-3">
              Industry Intelligence Dashboard
            </Badge>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {targetRole} Career Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Optimizing your career progress in <span className="text-white font-medium">{specializationName}</span>
            </p>
          </div>
          <Link href="/onboarding">
            <Badge variant="outline" className="text-slate-300 border-slate-700 hover:bg-slate-800 cursor-pointer gap-1.5 py-1.5 px-3 transition-colors">
              <Edit2 className="h-3.5 w-3.5" />
              Edit Career Goal
            </Badge>
          </Link>
        </div>

        {/* Hero Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-6 border-t border-slate-800">
          
          {/* Readiness Score Card */}
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-800/80 relative">
            <div className="flex justify-between items-center mb-2">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Readiness Score
              </p>
              <button 
                onClick={() => setShowBreakdown(!showBreakdown)}
                className="text-slate-400 hover:text-white transition-colors"
                title="View score breakdown"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-3xl font-extrabold text-white">{readinessScore}%</span>
              <div className="flex-1">
                <Progress value={readinessScore} className="h-2 bg-slate-700" />
              </div>
            </div>

            {/* Score Breakdown Dropdown */}
            {showBreakdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950/95 backdrop-blur-md rounded-xl p-4 border border-slate-800 text-xs text-slate-300 space-y-2 z-20 shadow-2xl animate-in fade-in-50 slide-in-from-top-2 duration-200">
                <p className="font-bold text-white mb-2 border-b border-slate-800 pb-1">Readiness Breakdown</p>
                <div className="flex justify-between">
                  <span>✓ Core Skills Match:</span>
                  <span className="font-semibold text-white">{youHave.length} / {requiredSkills.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>✓ Skill Ratio Percentage:</span>
                  <span className="font-semibold text-white">{readinessScore}%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                  Based directly on the core skills matching your profile compared to requirements for {targetRole}.
                </p>
              </div>
            )}
          </div>

          {/* Current Level Card */}
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-800/80">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
              Current Level
            </p>
            <p className="text-lg font-bold text-white flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-400 shrink-0" />
              {user?.experienceLevel || "Fresher"}
            </p>
          </div>

          {/* Market Outlook Card */}
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-800/80">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
              Market demand / Outlook
            </p>
            <div className="flex items-center gap-2">
              <Badge className={getDemandLevelColor(demandVal) + " border-none text-xs font-semibold px-2 py-0.5"}>
                {demandVal}
              </Badge>
              <span className="text-slate-300 flex items-center gap-1 text-sm font-semibold">
                <OutlookIcon className={`h-4 w-4 ${outlookColor}`} />
                {growthRateStr} Growth
              </span>
            </div>
          </div>

          {/* Next Milestone Card */}
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-800/80">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
              Next Milestone
            </p>
            <p className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-400 shrink-0" />
              {nextMilestone}
            </p>
          </div>

        </div>

        <div className="flex justify-between items-center text-xs text-slate-500 pt-4 border-t border-slate-800/50 mt-2">
          <span>Last Updated: {lastUpdateDate}</span>
          <span>Next Sync: {nextUpdateDistance}</span>
        </div>
      </div>

      {/* Main Grid: AI Recommendation / Today's Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Actionable AI Recommendation Card */}
        <Card className="border-primary/20 bg-primary/5 dark:bg-primary/5 flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-xl">AI Career Recommendation</CardTitle>
              <CardDescription>Targeted suggestion to maximize role readiness</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 flex-1">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-muted-foreground">
                Recommended Next Skill:
              </p>
              <Badge className="text-base py-1 px-3 bg-primary text-white border-none">
                {recommendedNext}
              </Badge>
            </div>

            {/* Configured Metadata Details */}
            {recMetadata && (
              <div className="space-y-3 pt-2 border-t text-sm">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Why Learn This?</p>
                  <p className="text-foreground text-sm mt-0.5 leading-relaxed">{recMetadata.why}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">Est. Time</p>
                    <p className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      {recMetadata.duration}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">Difficulty</p>
                    <Badge variant="outline" className="mt-0.5 text-xs font-medium border-slate-300 dark:border-slate-700">
                      {recMetadata.difficulty}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">Career Impact</p>
                    <Badge className="mt-0.5 text-xs font-semibold bg-green-500/10 text-green-700 dark:text-green-400 border-none">
                      {recMetadata.impact}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="pt-4 border-t border-slate-100 dark:border-slate-800">
            {missing.length > 0 ? (
              <Link href={`/dashboard/quiz?skill=${encodeURIComponent(recommendedNext)}`} className="w-full">
                <Button className="w-full gap-2 text-white bg-primary hover:bg-primary/95 transition-all">
                  <Brain className="h-4 w-4" />
                  Quick Skill Quiz for {recommendedNext}
                </Button>
              </Link>
            ) : (
              <Link href="/interview" className="w-full">
                <Button className="w-full gap-2 text-white bg-primary hover:bg-primary/95 transition-all">
                  <Brain className="h-4 w-4" />
                  Launch Interview Prep
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>

        {/* Today's Mission Card */}
        <Card className="flex flex-col justify-between border-slate-200 dark:border-slate-800 shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ListTodo className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl">Today's Mission</CardTitle>
            </div>
            <CardDescription>Daily actionable goal to advance your progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 pt-2">
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-900 space-y-2">
              <h4 className="font-extrabold text-base text-foreground">{todaysGoal.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{todaysGoal.desc}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-sm">
              <div>
                <span className="text-xs text-muted-foreground uppercase font-semibold">Estimated Time</span>
                <p className="font-bold text-foreground flex items-center gap-1.5 mt-0.5">
                  <Clock className="h-4 w-4 text-primary" />
                  {todaysGoal.duration}
                </p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase font-semibold">Mission Value</span>
                <p className="font-bold text-green-600 dark:text-green-400 flex items-center gap-1.5 mt-0.5">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  {todaysGoal.impact}
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-4 border-t border-slate-100 dark:border-slate-800">
            {todaysGoal.isMock ? (
              <Link href="/interview" className="w-full">
                <Button className="w-full gap-2 text-white bg-primary hover:bg-primary/95 transition-all">
                  <Brain className="h-4 w-4" />
                  {todaysGoal.actionText}
                </Button>
              </Link>
            ) : (
              <Button 
                onClick={() => handleLearnResource(todaysGoal.skill)} 
                className="w-full gap-2 text-white bg-primary hover:bg-primary/95 transition-all"
              >
                <Sparkles className="h-4 w-4" />
                {todaysGoal.actionText}
              </Button>
            )}
          </CardFooter>
        </Card>

      </div>

      {/* Skill Gap Analysis & Learn Next */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Skill Gap & Career Readiness */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Skill Gap Analysis</CardTitle>
            <CardDescription>
              Comparing your skills with requirements for {targetRole}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-1">
            
            {/* Visual Skill Progress Bar */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-900">
              <div className="flex justify-between items-center mb-1 text-sm font-semibold text-foreground">
                <span>Core Skill Readiness</span>
                <span>{youHave.length} / {requiredSkills.length} Acquired</span>
              </div>
              <Progress value={readinessScore} className="h-2.5" />
              <p className="text-xs text-muted-foreground mt-1.5">
                Acquire all core skills to reach 100% and unlock advanced career milestones.
              </p>
            </div>

            <div className="space-y-3">
              {/* You Have Section */}
              {youHave.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">
                    You Have:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {youHave.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-xs bg-green-500/10 text-green-700 dark:text-green-300 px-2 py-1 rounded-full border border-green-500/20"
                      >
                        <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Section */}
              {missing.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-xs font-bold text-yellow-600 dark:text-yellow-400 uppercase tracking-wider">
                    Missing Core Skills:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {missing.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-xs bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded-full border border-yellow-500/20"
                      >
                        <AlertCircle className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {missing.length === 0 && (
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg text-sm text-green-600 dark:text-green-400 font-medium">
                  ✓ You match all required core skills for this role!
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Learn Next Priorities Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Learn Next & Priority List</CardTitle>
            <CardDescription>Prioritized roadmap of missing skills</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 flex-1">
            <div className="space-y-2 mt-1">
              {missing.length > 0 ? (
                missing.map((skill, index) => {
                  let priorityTag = "📉 Recommended";
                  let badgeStyle = "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-none";
                  
                  if (index === 0 || index === 1) {
                    priorityTag = "🔥 High Priority";
                    badgeStyle = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-none";
                  } else if (index === 2 || index === 3) {
                    priorityTag = "⭐ Medium Priority";
                    badgeStyle = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-none";
                  }
                  
                  return (
                    <div key={index} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-900">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-sm text-foreground">{skill}</span>
                        <Badge className={badgeStyle + " text-[10px]"}>
                          {priorityTag}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No missing skills. You are ready to excel!
                </div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Salary Progression Chart Section */}
      <div className="flex justify-center">
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle>Salary Insights & Progression for {targetRole}s</CardTitle>
            <CardDescription>
              Expected salary increases in Lakhs Per Annum (LPA) as you advance your career
            </CardDescription>
            
            {/* Average and Range indicators */}
            <div className="flex justify-center gap-8 mt-4 pt-2 border-t border-b border-slate-100 dark:border-slate-800 py-3">
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase font-semibold">Average Salary (Mid)</p>
                <p className="text-2xl font-extrabold text-primary">₹{(baseMedianLPA * 1.1).toFixed(1)} LPA</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase font-semibold">Overall Range</p>
                <p className="text-2xl font-extrabold text-foreground">
                  ₹{(baseMedianLPA * 0.35).toFixed(1)} - ₹{(baseMedianLPA * 3.5).toFixed(1)} LPA
                </p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Recharts Salary BarChart */}
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={salaryData}
                  margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-background border rounded-xl p-3 shadow-xl space-y-1">
                            <p className="font-bold text-sm text-foreground">{label}</p>
                            <p className="text-xs text-muted-foreground font-semibold uppercase">{data.exp} Experience</p>
                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                            <p className="text-xs text-slate-500">
                              Min: <span className="font-semibold text-foreground">₹{data.min} LPA</span>
                            </p>
                            <p className="text-xs text-slate-500">
                              Median: <span className="font-semibold text-primary">₹{data.median} LPA</span>
                            </p>
                            <p className="text-xs text-slate-500">
                              Max: <span className="font-semibold text-foreground">₹{data.max} LPA</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="min" fill="#94a3b8" name="Min salary (LPA)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="median" fill="#6366f1" name="Median salary (LPA)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="max" fill="#475569" name="Max salary (LPA)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Progression List Details */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              {salaryProgression.map((prog, index) => (
                <div key={index} className="bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 flex flex-col justify-between">
                  <div>
                    <Badge variant="outline" className="text-[9px] mb-1.5 shrink-0 select-none border-primary/20 text-primary">
                      {prog.exp}
                    </Badge>
                    <p className="font-bold text-xs text-foreground truncate">{prog.title}</p>
                  </div>
                  <p className="text-sm font-extrabold text-foreground mt-2">{prog.salary}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Roadmap Checklist Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ListTodo className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">{targetRole} Career Roadmap</CardTitle>
          </div>
          <CardDescription>
            Click on any item to view its details and access learning/practice resources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 pl-6 space-y-6 py-2">
            {requiredSkills.map((skill, index) => {
              const isAcquired = youHave.includes(skill);
              const isExpanded = expandedSkillIndex === index;
              return (
                <div key={index} className="relative group">
                  {/* Timeline bullet indicator */}
                  <div className={`absolute -left-[35px] top-1.5 h-4 w-4 rounded-full border-2 flex items-center justify-center transition-all ${
                    isAcquired 
                      ? "bg-green-500 border-green-500 dark:bg-green-400 dark:border-green-400 shadow-md shadow-green-500/20" 
                      : "bg-background border-slate-300 dark:border-slate-700"
                  }`}>
                    {isAcquired && (
                      <span className="text-[8px] text-white font-bold">✓</span>
                    )}
                  </div>

                  <div 
                    onClick={() => setExpandedSkillIndex(isExpanded ? null : index)}
                    className="flex flex-col gap-3 p-4 bg-slate-50 dark:bg-slate-900/35 border border-slate-100 dark:border-slate-900 rounded-xl transition-all duration-300 hover:border-primary/25 hover:bg-slate-100/50 dark:hover:bg-slate-900/60 cursor-pointer select-none"
                  >
                    {/* Top row */}
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-foreground">{index + 1}. {skill}</span>
                        {isAcquired ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100 border-none text-[9px] py-0.5">
                            Acquired
                          </Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 hover:bg-yellow-100 border-none text-[9px] py-0.5">
                            Missing
                          </Badge>
                        )}
                      </div>
                      <div>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Expandable Action Details */}
                    {isExpanded && (
                      <div className="space-y-3 pt-2 border-t border-slate-200/50 dark:border-slate-800/50 animate-in fade-in-50 slide-in-from-top-1 duration-200">
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {getSkillMetadata(skill)?.why || "Core concept validation."}
                        </p>
                        {!isAcquired && (
                          <div className="flex gap-3 pt-1" onClick={(e) => e.stopPropagation()}>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              onClick={() => handleLearnResource(skill)}
                            >
                              <Sparkles className="h-3 w-3 text-primary" />
                              Learn Resource
                            </Button>
                            <Link href={`/dashboard/quiz?skill=${encodeURIComponent(skill)}`}>
                              <Button 
                                size="sm"
                                className="text-xs gap-1.5 h-8 text-white bg-primary hover:bg-primary/95 transition-all border-none"
                              >
                                <Brain className="h-3 w-3" />
                                Quick Skill Quiz
                              </Button>
                            </Link>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Key Industry Trends */}
      {insights && (
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle>Key Industry Trends</CardTitle>
            <CardDescription>Current trends shaping the {specializationName} landscape</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(insights?.keyTrends || insights?.KeyTrends || []).map((trend, index) => (
                <div key={index} className="flex items-start gap-3 bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
                  <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
                  <span className="text-sm text-foreground leading-relaxed">{trend}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI-Generated Learning Path Custom Modal Overlay */}
      {selectedPath && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative text-white space-y-4">
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedPath(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors text-lg font-bold"
              disabled={loadingPath}
            >
              ✕
            </button>

            {loadingPath ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-sm text-slate-400 animate-pulse">Generating your personalized AI Learning Path...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Learning Path</span>
                </div>
                
                <div>
                  <h3 className="text-2xl font-extrabold tracking-tight">{selectedPath.skill} Mastery Guide</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Customized for a {targetRole}</p>
                </div>

                {/* Weeks Timeline */}
                <div className="space-y-4 pt-2">
                  {selectedPath.weeks?.map((week, idx) => (
                    <div 
                      key={idx} 
                      className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-2 hover:border-slate-800 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-xs uppercase tracking-wider text-primary font-bold">
                          Week {week.weekNumber}: {week.title}
                        </p>
                        <Badge variant="outline" className="text-[9px] border-slate-700 text-slate-400">
                          Active Phase
                        </Badge>
                      </div>
                      
                      {/* Topics */}
                      <ul className="text-xs text-slate-300 space-y-1 pl-4 list-disc">
                        {week.topics?.map((topic, tIdx) => (
                          <li key={tIdx}>{topic}</li>
                        ))}
                      </ul>

                      {/* Project Block */}
                      {week.project && (
                        <div className="mt-2 text-xs bg-primary/10 border border-primary/20 rounded p-2 text-primary flex items-start gap-1.5">
                          <Check className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-extrabold">Weekly Project:</span> {week.project}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Modal Footer CTA */}
                <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedPath(null)}
                    className="text-xs h-9 border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white"
                  >
                    Close Pathway
                  </Button>
                  <Link href={`/dashboard/quiz?skill=${encodeURIComponent(selectedPath.skill)}`}>
                    <Button 
                      className="text-xs h-9 text-white bg-primary hover:bg-primary/95 gap-1.5 border-none"
                    >
                      <Brain className="h-4.5 w-4.5" />
                      Quick Skill Quiz
                    </Button>
                  </Link>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardView;