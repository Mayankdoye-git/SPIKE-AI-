import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserOnboardingStatus, getUserProfile } from "@/actions/user";
import { getUserAssessments, getPersonalizedInterviewConfig } from "@/actions/interview";
import InterviewBoard from "./_components/interview-board";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { industries } from "@/data/industries";
import { getSkillsForRole, getTargetRolesForSpecialization, getBlueprintForRole, getCareerProgression, getRoleDescription } from "@/data/target-roles";
import { 
  Brain, 
  Clock, 
  ShieldAlert, 
  Award, 
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Circle,
  XCircle,
  Loader,
  BookOpen,
  ArrowRight,
  Star
} from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────────────────────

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
  return { industryName: indPart, specializationName: specPart || "N/A" };
};

function getPersonalizedTracks(user, specializationName) {
  const targetRole = user.targetRole;
  const siblings   = getTargetRolesForSpecialization(specializationName) || [];
  const ordered    = [targetRole, ...siblings.filter(r => r !== targetRole)].filter(Boolean).slice(0, 5);
  return ordered.map(role => ({
    id:          role,
    title:       role,
    description: getRoleDescription(role),
    skills:      getSkillsForRole(role),
    duration:    "5 Rounds"
  }));
}

function generatePersonalizedRecommendations(weakestArea, skillStates, targetRole) {
  const steps = [];
  if (weakestArea && weakestArea !== "None recorded yet") {
    steps.push(`Retry ${targetRole} interview — focus on improving: ${weakestArea}`);
    steps.push(`Practice targeted questions around "${weakestArea}"`);
  }
  const missings = (skillStates || []).filter(s => s.state === "Missing");
  if (missings.length > 0) {
    steps.push(`Learn ${missings[0].name} — required skill for ${targetRole}`);
  }
  if (steps.length < 3) {
    steps.push(`Complete a full 5-round ${targetRole} mock simulation`);
  }
  return steps.slice(0, 3);
}

// ─── Skill state badge ───────────────────────────────────────────────────────

const STATE_CONFIG = {
  "Verified by Quiz":      { color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20", icon: "✓ Quiz" },
  "Verified by Interview": { color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",       icon: "✓ Interview" },
  "In Progress":           { color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",   icon: "⟳ In Progress" },
  "Declared":              { color: "text-slate-500 dark:text-slate-400 bg-slate-500/10 border-slate-500/20",   icon: "○ Declared" },
  "Missing":               { color: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20",           icon: "✗ Missing" },
};

// ─── Page ────────────────────────────────────────────────────────────────────

const InterviewPage = async ({ searchParams }) => {
  const { hasCompletedOnboarding } = await getUserOnboardingStatus();

  if (!hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  const { user }    = await getUserProfile();
  const assessments = await getUserAssessments();
  const config      = user.targetRole ? await getPersonalizedInterviewConfig(user.targetRole) : null;
  const { industryName, specializationName } = getIndustryDetails(user.industry);

  const resolvedParams  = await searchParams;
  const selectedTrackId = resolvedParams?.track || "";
  const viewAssessmentId = resolvedParams?.viewAssessmentId || "";

  // Case 1: Viewing a specific past report
  if (viewAssessmentId) {
    const selectedAssessment = assessments.find((a) => a.id === viewAssessmentId);
    if (selectedAssessment) {
      const trackName = selectedAssessment.category.replace(" Interview Simulation", "");
      return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
          <div className="max-w-4xl mx-auto px-4">
            <InterviewBoard track={trackName} user={user} initialReport={selectedAssessment} />
          </div>
        </div>
      );
    }
  }

  // Case 2: Running a mock interview track simulation
  if (selectedTrackId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <InterviewBoard track={selectedTrackId} user={user} />
        </div>
      </div>
    );
  }

  // Case 3: Main dashboard ─────────────────────────────────────────────────

  // Tracks
  const TRACKS = user.targetRole
    ? getPersonalizedTracks(user, specializationName)
    : [];

  // Skill states (from config which already computed them)
  const requiredSkills = getSkillsForRole(user.targetRole || "");
  const skillStates    = config?.skillStates || [];

  // Career progression
  const progression    = getCareerProgression(user.targetRole || "");
  const currentStepIdx = (() => {
    if (!user.targetRole) return 2;
    const idx = progression.findIndex(
      s => s.toLowerCase().includes(user.targetRole.toLowerCase()) ||
           user.targetRole.toLowerCase().includes(s.toLowerCase())
    );
    return idx >= 0 ? idx : 2;
  })();

  // Trend & recommendations
  const lastAssessment = assessments[0];
  let strongestArea = "None recorded yet";
  let weakestArea   = "None recorded yet";
  if (lastAssessment?.imprvementTip) {
    try {
      const tip = JSON.parse(lastAssessment.imprvementTip);
      if (tip.strengths?.length > 0) strongestArea = tip.strengths[0];
      if (tip.weakAreas?.length > 0)  weakestArea   = tip.weakAreas[0];
    } catch {}
  }

  const recommendedSteps = generatePersonalizedRecommendations(weakestArea, skillStates, user.targetRole || "");

  const scoreTrend = (() => {
    if (assessments.length < 2) return "none";
    const recent = assessments.slice(0, 3).map(a => a.quizScore);
    const avg    = arr => arr.reduce((s, v) => s + v, 0) / arr.length;
    const diff   = recent[0] - avg(recent.slice(1));
    if (diff > 4) return "up";
    if (diff < -4) return "down";
    return "stable";
  })();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-10">

        {/* ── Hero Banner ─────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-primary/10 via-violet-500/5 to-indigo-500/10 p-8 md:p-10 shadow-lg">
          <div className="absolute right-0 top-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -z-10" />
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              SPIKE AI Simulator
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
              Mock Interview Simulator
            </h1>
            <p className="text-sm md:text-base text-slate-400 leading-relaxed font-medium">
              AI-powered 5-round simulations personalized to your role, industry, and skill level. Get graded on Accuracy, Clarity, and Depth in real time.
            </p>
          </div>
        </div>

        {/* ── Adaptive Config Card ──────────────────────────────────── */}
        {config && (
          <Card className="border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900/60 dark:to-slate-900/20 rounded-3xl p-6 md:p-8 shadow-md space-y-6">
            <div className="flex flex-col lg:flex-row gap-6 justify-between items-start">
              <div className="space-y-6 w-full lg:max-w-3xl">
                <div className="flex items-center gap-2">
                  <Badge className="bg-primary/20 text-primary border-none font-extrabold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Adaptive Interview Config
                  </Badge>
                  <Badge variant="outline" className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                    config.difficulty === "Beginner"
                      ? "text-green-500 bg-green-500/5 border-green-500/20"
                      : config.difficulty === "Advanced"
                        ? "text-purple-500 bg-purple-500/5 border-purple-500/20"
                        : "text-blue-500 bg-blue-500/5 border-blue-500/20"
                  }`}>
                    {config.difficulty} Tier
                  </Badge>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-foreground">Simulator Settings for {user.targetRole}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    SPIKE AI tunes mock questions to your industry, role, verified skills, and interview history.
                  </p>
                </div>

                {/* Configuration grid */}
                <div className="p-4 bg-background/50 border dark:border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Interview Configuration</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    {[
                      { label: "Industry",       value: industryName },
                      { label: "Specialization", value: specializationName },
                      { label: "Target Role",    value: user.targetRole },
                      { label: "Experience",     value: user.experienceLevel },
                      { label: "Difficulty",     value: config.difficulty },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold mb-0.5">{label}</span>
                        <span className="font-semibold text-foreground truncate block">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Score metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1 p-3 bg-background/50 border dark:border-slate-800 rounded-xl">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Profile Readiness</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-foreground">{config.readiness}%</span>
                      <span className="text-[10px] text-muted-foreground font-medium">({user.skills?.length || 0} skills)</span>
                    </div>
                    <Progress value={config.readiness} className="h-1 bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <div className="space-y-1 p-3 bg-background/50 border dark:border-slate-800 rounded-xl">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Verified Skills</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-foreground">{config.verifiedCount || 0}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">/ {requiredSkills.length} required</span>
                    </div>
                    <Progress value={Math.round(((config.verifiedCount || 0) / Math.max(requiredSkills.length, 1)) * 100)} className="h-1 bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>

              {/* Launch button + composite score */}
              <div className="flex flex-row lg:flex-col sm:items-center justify-between lg:justify-center w-full lg:w-auto p-4 bg-background/50 border dark:border-slate-800 rounded-2xl gap-4 self-stretch lg:self-auto min-w-[220px]">
                <div className="space-y-1 w-full text-left lg:text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Composite Score</span>
                  <div className="text-3xl font-black text-foreground flex items-baseline justify-start lg:justify-center gap-1">
                    <span>{config.score}</span>
                    <span className="text-xs text-muted-foreground font-normal">/100</span>
                  </div>
                </div>
                <Link href={`/interview?track=${encodeURIComponent(user.targetRole)}`} className="w-full sm:w-auto text-center">
                  <Button className="w-full text-white text-xs font-bold gap-1 px-4 py-2">
                    Launch Simulator
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Interview Blueprint */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Upcoming Interview Blueprint</span>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {getBlueprintForRole(user.targetRole, config.difficulty).map((roundName, idx) => (
                  <div key={idx} className="p-3 bg-background/50 border dark:border-slate-800 rounded-xl space-y-1">
                    <span className="text-[9px] font-bold text-primary block">Round 0{idx + 1}</span>
                    <span className="text-xs font-semibold text-foreground leading-tight block" title={roundName}>{roundName}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill States */}
            {skillStates.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Skill Verification Status</span>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-muted-foreground font-medium">
                    <span className="text-emerald-500">✓ Quiz  </span>
                    <span className="text-blue-500">✓ Interview  </span>
                    <span className="text-amber-500">⟳ In Progress  </span>
                    <span className="text-slate-400">○ Declared  </span>
                    <span className="text-red-500">✗ Missing</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skillStates.map((skill, i) => {
                    const cfg = STATE_CONFIG[skill.state] || STATE_CONFIG["Declared"];
                    return (
                      <span key={i} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.color}`}>
                        {cfg.icon} {skill.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* ── Career Progression Ladder ─────────────────────────── */}
        {user.targetRole && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Career Progression Roadmap
            </h2>
            <Card className="border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 rounded-3xl overflow-hidden shadow-sm">
              <CardContent className="p-6 md:p-8">
                <p className="text-xs text-muted-foreground mb-6">
                  Your current role is highlighted. Ace mock interviews to accelerate to the next tier.
                </p>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-3 overflow-x-auto pb-2">
                  {progression.map((stage, idx) => {
                    const isCurrent = idx === currentStepIdx;
                    const isPast    = idx < currentStepIdx;
                    return (
                      <React.Fragment key={idx}>
                        {idx > 0 && (
                          <ArrowRight className={`h-4 w-4 shrink-0 hidden md:block ${isPast ? "text-primary" : "text-slate-300 dark:text-slate-700"}`} />
                        )}
                        <div className={`flex flex-col items-center text-center gap-1.5 min-w-[100px] p-3 rounded-2xl border transition-all shrink-0 ${
                          isCurrent
                            ? "border-primary bg-primary/10 shadow-md shadow-primary/10"
                            : isPast
                              ? "border-slate-200 dark:border-slate-700 bg-background/50 opacity-60"
                              : "border-slate-200 dark:border-slate-800 bg-background/30 opacity-40"
                        }`}>
                          <span className={`text-[9px] font-bold uppercase tracking-wider ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                            Stage {idx + 1}
                          </span>
                          <span className={`text-xs font-bold leading-tight ${isCurrent ? "text-foreground" : "text-muted-foreground"}`}>
                            {stage}
                          </span>
                          {isCurrent && (
                            <span className="text-[9px] bg-primary text-white px-1.5 py-0.5 rounded-full font-bold">You are here</span>
                          )}
                          {isPast && (
                            <span className="text-[9px] text-emerald-500 font-bold">✓ Completed</span>
                          )}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── Personalized Interview Tracks ─────────────────────── */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            {user.targetRole
              ? `Recommended Interview Tracks for ${user.targetRole}`
              : "Choose a Career Track"}
          </h2>

          {!user.targetRole && (
            <p className="text-sm text-muted-foreground">
              Complete your onboarding to see personalized interview tracks.
            </p>
          )}

          {TRACKS.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {TRACKS.map((track) => {
                const isRecommended = user.targetRole === track.id;
                return (
                  <Card
                    key={track.id}
                    className={`border hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                      isRecommended ? "border-primary/50 shadow-md shadow-primary/5" : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="p-3 bg-slate-100 dark:bg-slate-900 border dark:border-slate-800 rounded-xl text-primary shrink-0">
                          <Brain className="h-6 w-6" />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {isRecommended && (
                            <Badge className="bg-primary/20 text-primary hover:bg-primary/25 border-none font-bold text-[9px] uppercase tracking-wider">
                              ⭐ Your Target Role
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-[9px] uppercase font-bold tracking-wider">
                            {config?.difficulty || "Intermediate"}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <CardTitle className="text-lg font-bold text-foreground">{track.title}</CardTitle>
                        <CardDescription className="text-xs leading-relaxed text-slate-400 font-medium">
                          {track.description}
                        </CardDescription>
                      </div>

                      <div className="space-y-1.5 pt-2">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Key Skills:</span>
                        <div className="flex flex-wrap gap-1">
                          {track.skills.slice(0, 5).map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-[10px] font-semibold">
                              {skill}
                            </Badge>
                          ))}
                          {track.skills.length > 5 && (
                            <Badge variant="secondary" className="text-[10px] font-semibold">
                              +{track.skills.length - 5} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <CardFooter className="bg-slate-50/50 dark:bg-slate-900/10 border-t p-4 flex justify-between items-center text-xs">
                      <span className="flex items-center gap-1 font-medium text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {track.duration}
                      </span>
                      <Link href={`/interview?track=${encodeURIComponent(track.id)}`}>
                        <Button size="sm" className="text-white text-xs gap-1.5 font-bold">
                          Start Interview
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Recent Mock Interviews ────────────────────────────── */}
        <div className="space-y-4 pt-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" /> Recent Mock Interviews
          </h2>

          {assessments.length > 0 && (
            <Card className="border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 rounded-3xl overflow-hidden shadow-sm">
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b dark:border-slate-800 pb-4 gap-2">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      {scoreTrend === "up"
                        ? <TrendingUp className="h-5 w-5 text-emerald-500" />
                        : scoreTrend === "down"
                          ? <TrendingDown className="h-5 w-5 text-red-500" />
                          : <Minus className="h-5 w-5 text-amber-500" />
                      }
                      Interview Journey & Progress
                    </h3>
                    <p className="text-xs text-muted-foreground">Track your attempts, skill mastery, and score progress</p>
                  </div>
                  {assessments.length > 1 && (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Overall Trend</span>
                      <span className={`text-xs font-black ${
                        scoreTrend === "up" ? "text-emerald-500" : scoreTrend === "down" ? "text-red-500" : "text-amber-500"
                      }`}>
                        {(() => {
                          const first = assessments[assessments.length - 1].quizScore;
                          const last  = assessments[0].quizScore;
                          const diff  = Math.round(last - first);
                          return diff >= 0 ? `+${diff}% Improvement` : `${diff}% Decrease`;
                        })()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">

                  {/* Column 1: Journey Stats */}
                  <div className="space-y-4 pr-0 md:pr-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Journey Stats</h4>
                    <div className="space-y-3">
                      {[
                        { label: "Attempts",     value: assessments.length },
                        { label: "Highest Score", value: `${Math.round(Math.max(...assessments.map(a => a.quizScore)))}%` },
                        { label: "Current Level", value: config?.difficulty || "Beginner", isBadge: true },
                      ].map(({ label, value, isBadge }) => (
                        <div key={label} className="flex justify-between items-center text-xs">
                          <span className="text-muted-foreground">{label}:</span>
                          {isBadge
                            ? <Badge variant="secondary" className="font-bold text-[10px] uppercase">{value}</Badge>
                            : <span className="font-extrabold text-foreground">{value}</span>
                          }
                        </div>
                      ))}
                      <div className="space-y-1">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">Top Strength</span>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold truncate leading-tight" title={strongestArea}>{strongestArea}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">Priority Skill Gap</span>
                        <p className="text-xs text-amber-600 dark:text-amber-500 font-semibold truncate leading-tight" title={weakestArea}>{weakestArea}</p>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Next Milestone */}
                  <div className="space-y-4 pt-4 md:pt-0 pl-0 md:pl-6 pr-0 md:pr-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Next Milestone</h4>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">Next Goal</span>
                        <div className="text-xs font-bold text-foreground">
                          {!config ? "40% → Intermediate Tier"
                            : config.difficulty === "Beginner" ? "40% → Intermediate Tier"
                            : config.difficulty === "Intermediate" ? "70% → Advanced Tier"
                            : "90%+ → Expert Mastery"}
                        </div>
                      </div>
                      <div className="space-y-1 pt-1 border-t dark:border-slate-800/80">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Recommended Next Steps</span>
                        <ul className="text-[10px] text-slate-500 dark:text-slate-400 space-y-1 font-semibold list-decimal pl-3">
                          {recommendedSteps.map((step, idx) => (
                            <li key={idx} className="leading-tight">{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Score Trajectory */}
                  <div className="space-y-4 pt-4 md:pt-0 pl-0 md:pl-6 flex flex-col justify-between">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Score Trajectory</h4>
                    <div className="flex items-center overflow-x-auto py-2 scrollbar-none gap-4">
                      {[...assessments].reverse().map((a, idx, arr) => {
                        const formattedDate = new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                        const score = Math.round(a.quizScore);
                        let scoreColor = "text-red-500 bg-red-500/10 border-red-500/20";
                        if (score >= 70) scoreColor = "text-green-500 bg-green-500/10 border-green-500/20";
                        else if (score >= 50) scoreColor = "text-amber-500 bg-amber-500/10 border-amber-500/20";
                        return (
                          <React.Fragment key={a.id}>
                            {idx > 0 && <div className="h-0.5 w-12 bg-slate-200 dark:bg-slate-800 shrink-0 self-center" />}
                            <div className="flex flex-col items-center gap-1 shrink-0">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${scoreColor}`}>{score}%</span>
                              <span className="text-[9px] font-semibold text-muted-foreground">{formattedDate}</span>
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                    <div className="pt-2 border-t dark:border-slate-800 text-[10px] text-muted-foreground flex justify-between items-center">
                      <span>Last interview:</span>
                      <span className="font-bold text-foreground">
                        {assessments[0].category.replace(" Interview Simulation", "")} ({new Date(assessments[0].createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })})
                      </span>
                    </div>
                  </div>

                </div>
              </CardContent>
            </Card>
          )}

          {/* Assessment list */}
          {assessments.length > 0 ? (
            <div className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-slate-50/30 dark:bg-slate-900/10">
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {assessments.map((a) => {
                  const trackName = a.category.replace(" Interview Simulation", "").replace(" Skill Quiz", " (Quiz)");
                  const formattedDate = new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                  const score = Math.round(a.quizScore);
                  let scoreColor = "text-red-500";
                  if (score >= 70) scoreColor = "text-green-500";
                  else if (score >= 50) scoreColor = "text-amber-500";

                  return (
                    <div key={a.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 text-primary rounded-xl shrink-0">
                          <Brain className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-foreground">{trackName}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {formattedDate}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Score</span>
                          <span className={`text-sm font-black ${scoreColor}`}>{score}%</span>
                        </div>
                        {a.category.endsWith("Interview Simulation") && (
                          <Link href={`/interview?viewAssessmentId=${a.id}`}>
                            <Button variant="outline" size="sm" className="text-xs font-bold gap-1">
                              View Report
                              <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <Card className="border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center space-y-3">
              <div className="inline-flex items-center justify-center p-3 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-base font-bold text-foreground">No mock interviews completed yet</CardTitle>
                <CardDescription className="text-xs max-w-sm mx-auto font-medium">
                  Select your target role above and complete your first simulated interview to generate full report dashboards.
                </CardDescription>
              </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
};

export default InterviewPage;