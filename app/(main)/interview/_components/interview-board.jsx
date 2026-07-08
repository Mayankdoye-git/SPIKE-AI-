"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  startMockInterview, 
  submitInterviewAnswer, 
  generateFinalInterviewReport,
  getPersonalizedInterviewConfig
} from "@/actions/interview";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Brain, 
  Cpu, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  ArrowLeft, 
  Award, 
  AlertCircle, 
  TrendingUp, 
  Lightbulb, 
  ThumbsUp,
  User,
  MessageSquare
} from "lucide-react";


const InterviewBoard = ({ track, user, initialReport = null }) => {
  const router = useRouter();
  const handleBack = () => {
    router.push("/interview");
  };
  // If viewing a past report, status is immediately 'completed'
  const [status, setStatus] = useState(initialReport ? "completed" : "loading_first");
  const [currentIdx, setCurrentIdx] = useState(0); // 0 to 4
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [history, setHistory] = useState([]);
  
  const [nextRoundData, setNextRoundData] = useState(null);
  const [finalReport, setFinalReport] = useState(initialReport);
  const [actionLoading, setActionLoading] = useState(false);
  const [resolvedDifficulty, setResolvedDifficulty] = useState("Intermediate");
  const [dynamicSteps, setDynamicSteps] = useState([
    { label: "Round 1", desc: "Loading..." },
    { label: "Round 2", desc: "Loading..." },
    { label: "Round 3", desc: "Loading..." },
    { label: "Round 4", desc: "Loading..." },
    { label: "Round 5", desc: "Loading..." }
  ]);

  // Load config & first round question on mount
  useEffect(() => {
    let isMounted = true;
    const fetchConfigAndFirstRound = async () => {
      try {
        if (initialReport) {
          const config = await getPersonalizedInterviewConfig(track);
          if (isMounted) {
            setResolvedDifficulty(config.difficulty);
            if (config.blueprint) {
              setDynamicSteps(config.blueprint.map((name, i) => ({ label: `Round ${i+1}`, desc: name })));
            }
          }
        } else {
          const [config, result] = await Promise.all([
            getPersonalizedInterviewConfig(track),
            startMockInterview(track, user?.experienceLevel || "Fresher")
          ]);
          if (isMounted) {
            setResolvedDifficulty(config.difficulty);
            if (config.blueprint) {
              setDynamicSteps(config.blueprint.map((name, i) => ({ label: `Round ${i+1}`, desc: name })));
            }
            setCurrentQuestion(result);
            setStatus("answering");
          }
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          toast.error(err.message || "Failed to initialize interview details.");
          handleBack();
        }
      }
    };
    
    fetchConfigAndFirstRound();
    return () => { isMounted = false; };
  }, [track, user, initialReport]);

  const handleSubmitAnswer = async () => {
    const answerTrimmed = userAnswer.trim();
    if (!answerTrimmed) {
      toast.warning("Please enter your answer before submitting.");
      return;
    }

    setActionLoading(true);
    try {
      const result = await submitInterviewAnswer(
        track,
        currentIdx,
        currentQuestion.question,
        answerTrimmed,
        user?.experienceLevel || "Fresher"
      );

      setEvaluation(result.evaluation);
      setNextRoundData(result.nextRound);
      setStatus("evaluated");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Evaluation failed. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleNextRound = async () => {
    // Save current round to history
    const updatedHistory = [
      ...history,
      {
        round: currentQuestion.round,
        question: currentQuestion.question,
        answer: userAnswer,
        evaluation
      }
    ];
    setHistory(updatedHistory);

    if (currentIdx < 4 && nextRoundData) {
      // Move to next round question
      setCurrentIdx(currentIdx + 1);
      setCurrentQuestion(nextRoundData);
      setUserAnswer("");
      setEvaluation(null);
      setNextRoundData(null);
      setStatus("answering");
    } else {
      // 5 rounds completed, generate final report
      setStatus("submitting_report");
      try {
        const report = await generateFinalInterviewReport(track, updatedHistory);
        setFinalReport(report);
        setStatus("completed");
        toast.success("Final Interview Report generated successfully!");
      } catch (err) {
        console.error(err);
        toast.error(err.message || "Failed to generate report.");
        // Revert to evaluated status to let user retry
        setHistory(history); // restore previous history
        setStatus("evaluated");
      }
    }
  };

  // 1. Loading first question UI
  if (status === "loading_first") {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-6 max-w-2xl mx-auto text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
          <div className="relative bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-6 rounded-full shadow-lg">
            <Brain className="h-16 w-16 text-primary animate-bounce" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Initializing AI Mock Interview</h2>
          <p className="text-sm text-muted-foreground animate-pulse max-w-md">
            SPIKE AI is tailoring structural technical questions for the <span className="font-semibold text-foreground">{track}</span> track at your level...
          </p>
        </div>
      </div>
    );
  }

  // 2. Submitting final report UI
  if (status === "submitting_report") {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-6 max-w-2xl mx-auto text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-violet-500 opacity-20 rounded-full blur-xl animate-pulse"></div>
          <div className="relative bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-6 rounded-full shadow-lg">
            <Sparkles className="h-16 w-16 text-primary animate-spin" style={{ animationDuration: '3s' }} />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Analyzing Your Performance</h2>
          <p className="text-sm text-muted-foreground animate-pulse max-w-md">
            Synthesizing metrics from all 5 rounds. Calculating Accuracy, Clarity, Depth, and building your personalized learning roadmap...
          </p>
        </div>
      </div>
    );
  }

  // 3. Completed / View Report UI
  if (status === "completed" && finalReport) {
    // Parse improvement tip if it is stringified JSON
    let reportDetails = finalReport;
    if (typeof finalReport.imprvementTip === "string") {
      try {
        reportDetails = JSON.parse(finalReport.imprvementTip);
      } catch (e) {
        console.error("Failed to parse report details json", e);
      }
    }

    const score = finalReport.quizScore || finalReport.overallScore || 0;
    const strengths = reportDetails.strengths || [];
    const weakAreas = reportDetails.weakAreas || [];
    const recommendedLearningPath = reportDetails.recommendedLearningPath || [];
    const readinessIncrease = reportDetails.estimatedReadinessIncrease || 12;

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Report Hero */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>
          <div className="h-2 bg-gradient-to-r from-primary via-violet-500 to-indigo-500" />
          <CardHeader className="text-center pt-8 pb-6">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-primary/10 text-primary mb-4">
              <Award className="h-12 w-12" />
            </div>
            <CardTitle className="text-3xl font-extrabold tracking-tight">Interview Evaluation Report</CardTitle>
            <CardDescription className="text-sm text-muted-foreground font-medium mt-1">
              Track: {track || finalReport.category?.replace(" Interview Simulation", "")} • Difficulty: {resolvedDifficulty} • Level: {user?.experienceLevel || "Professional"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 max-w-3xl mx-auto px-6 pb-8">
            
            {/* Score & Readiness Score Gauge */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-slate-50/50 dark:bg-slate-900/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <div className="text-center space-y-2 border-r border-slate-200 dark:border-slate-800 last:border-0 md:pr-6 pr-0">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Overall Match Score</span>
                <div className="relative flex items-center justify-center h-32">
                  <div className="text-5xl font-black text-foreground">{score}%</div>
                </div>
                <p className="text-xs text-muted-foreground font-medium">Weighted average across Accuracy, Clarity, and Depth.</p>
              </div>

              <div className="text-center space-y-2 md:pl-6 pl-0">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Estimated Readiness Score Increase</span>
                <div className="relative flex flex-col items-center justify-center h-32">
                  <div className="text-5xl font-black text-green-600 dark:text-green-400">+{readinessIncrease}%</div>
                  <div className="text-xs text-green-600 dark:text-green-400 font-bold uppercase mt-1">Estimated Gain</div>
                </div>
                <p className="text-xs text-muted-foreground font-medium">Potential impact on your profile career Readiness Score.</p>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border border-emerald-100 dark:border-emerald-950/40 bg-emerald-50/10 dark:bg-emerald-950/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <ThumbsUp className="h-4 w-4" /> Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-2.5">
                  {strengths.length > 0 ? (
                    strengths.map((str, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-foreground">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{str}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground">No specific strengths highlighted.</p>
                  )}
                </CardContent>
              </Card>

              <Card className="border border-amber-100 dark:border-amber-950/40 bg-amber-50/10 dark:bg-amber-950/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" /> Weak Areas
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-2.5">
                  {weakAreas.length > 0 ? (
                    weakAreas.map((weak, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-foreground">
                        <span className="h-1.5 w-1.5 bg-amber-500 rounded-full shrink-0 mt-1.5"></span>
                        <span className="leading-relaxed">{weak}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground">No critical focus areas highlighted.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recommended Learning Path */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Recommended 3-Step Learning Path
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedLearningPath.map((step, idx) => (
                  <div 
                    key={idx} 
                    className="relative bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-4 rounded-xl space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/20 bg-primary/5">
                        Step 0{idx + 1}
                      </Badge>
                      <p className="text-xs font-semibold text-foreground leading-snug">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Past Round Summary (if history exists) */}
            {history.length > 0 && (
              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Interview Transcript & Feedback
                </h3>
                <div className="space-y-4">
                  {history.map((h, idx) => (
                    <details 
                      key={idx} 
                      className="group border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/30 dark:bg-slate-900/10 overflow-hidden transition-all"
                    >
                      <summary className="flex justify-between items-center p-4 cursor-pointer font-semibold text-xs text-foreground hover:bg-slate-50 dark:hover:bg-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Round {idx + 1}:</span>
                          <span>{h.round.replace(/^Round \d+:\s*/i, "")}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="font-bold text-[10px]">
                            Avg: {Math.round((h.evaluation.accuracy + h.evaluation.clarity + h.evaluation.depth) / 3)}/10
                          </Badge>
                          <ChevronRight className="h-4 w-4 transform group-open:rotate-90 transition-transform text-muted-foreground" />
                        </div>
                      </summary>
                      <div className="p-4 pt-0 border-t border-slate-200 dark:border-slate-800 text-xs space-y-3 bg-white dark:bg-slate-950/40">
                        <div className="space-y-1 pt-3">
                          <p className="font-bold text-foreground">Question:</p>
                          <p className="text-slate-400 italic">"{h.question}"</p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-foreground">Your Answer:</p>
                          <p className="text-slate-400 italic">"{h.answer}"</p>
                        </div>
                        
                        <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
                        
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border text-center">
                            <span className="text-[10px] text-muted-foreground uppercase font-medium block">Accuracy</span>
                            <span className="font-bold text-foreground text-sm">{h.evaluation.accuracy}/10</span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border text-center">
                            <span className="text-[10px] text-muted-foreground uppercase font-medium block">Clarity</span>
                            <span className="font-bold text-foreground text-sm">{h.evaluation.clarity}/10</span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border text-center">
                            <span className="text-[10px] text-muted-foreground uppercase font-medium block">Depth</span>
                            <span className="font-bold text-foreground text-sm">{h.evaluation.depth}/10</span>
                          </div>
                        </div>

                        <div className="space-y-1 pt-1">
                          <p className="font-bold text-primary flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" /> Evaluator Feedback:
                          </p>
                          <p className="text-slate-400 leading-relaxed">{h.evaluation.feedback}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-amber-500 flex items-center gap-1">
                            <Lightbulb className="h-3 w-3" /> Suggested Improvement:
                          </p>
                          <p className="text-slate-400 leading-relaxed">{h.evaluation.suggestedImprovement}</p>
                        </div>
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            )}

          </CardContent>
          <CardFooter className="flex justify-center border-t border-slate-100 dark:border-slate-800 pt-6 pb-8 max-w-3xl mx-auto">
            <Button onClick={handleBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Return to Interview Prep
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 4. Interactive Simulation UI (answering or evaluated status)
  const isEvaluated = status === "evaluated";
  const stepLabel = dynamicSteps[currentIdx]?.label || "Round Focus";
  const stepDesc = dynamicSteps[currentIdx]?.desc || "";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Structural Stepper */}
      <div className="hidden md:flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
        {dynamicSteps.map((step, idx) => {
          const isActive = idx === currentIdx;
          const isDone = idx < currentIdx;
          return (
            <div key={idx} className="flex flex-col items-center flex-1 text-center space-y-1.5 relative">
              <div className="flex items-center w-full justify-center">
                <div 
                  className={`h-8 w-8 rounded-full border flex items-center justify-center font-bold text-xs transition-all z-10 ${
                    isActive 
                      ? "bg-primary border-primary text-white shadow-md shadow-primary/25 scale-110" 
                      : isDone 
                        ? "bg-emerald-500 border-emerald-500 text-white" 
                        : "bg-background border-slate-200 dark:border-slate-800 text-muted-foreground"
                  }`}
                >
                  {isDone ? "✓" : idx + 1}
                </div>
              </div>
              <span className={`text-[10px] font-bold tracking-tight ${isActive ? "text-primary font-extrabold" : "text-muted-foreground"}`}>
                {step.desc}
              </span>
            </div>
          );
        })}
      </div>

      <Card className="border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-primary to-violet-500" />
        
        <CardHeader className="space-y-3">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-semibold">
              <Cpu className="h-3.5 w-3.5 text-primary" />
              {resolvedDifficulty} {track} Simulator
            </span>
            <span className="font-bold text-primary uppercase bg-primary/10 px-2 py-0.5 rounded-full text-[10px]">
              Round {currentIdx + 1} of 5
            </span>
          </div>
          
          <div className="space-y-1">
            <CardTitle className="text-lg font-bold text-foreground">
              {stepDesc}
            </CardTitle>
            <p className="text-[11px] text-slate-400 font-medium italic">
              Focus: Assessing role-specific capabilities
            </p>
          </div>
          
          <Progress value={((currentIdx) / 5) * 100} className="h-1.5 bg-slate-100 dark:bg-slate-800" />
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Question Console */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-900 relative">
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1 text-[10px] font-bold text-primary/75 uppercase tracking-wider">
              <Brain className="h-3 w-3" /> Interviewer
            </div>
            <p className="text-sm font-semibold text-foreground pt-3 leading-relaxed">
              {currentQuestion?.question}
            </p>
          </div>

          {/* User Answer Panel */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Your Response
              </label>
              <span className="text-[10px] text-muted-foreground font-medium">
                {userAnswer.length} characters
              </span>
            </div>
            
            <Textarea
              placeholder="Type your detailed response here. Provide specific examples to maximize your Accuracy, Clarity, and Depth scores..."
              className="min-h-[160px] rounded-xl border-slate-200 dark:border-slate-800 focus-visible:ring-primary leading-relaxed text-sm"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              disabled={actionLoading || isEvaluated}
            />

            {!isEvaluated && (
              <Button 
                onClick={handleSubmitAnswer}
                disabled={actionLoading || !userAnswer.trim()}
                className="w-full gap-2 text-white bg-primary hover:bg-primary/95 shadow-md shadow-primary/10"
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AI Interviewer is analyzing response...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Submit Response
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Real-time AI Evaluation Panel */}
          {isEvaluated && evaluation && (
            <div className="space-y-5 animate-in fade-in slide-in-from-top-3 duration-300 border-t pt-5">
              
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Award className="h-4 w-4 text-primary" /> AI Evaluation Feedback
              </h3>
              
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Accuracy</span>
                  <span className="font-extrabold text-foreground text-base">{evaluation.accuracy} <span className="text-xs text-muted-foreground font-normal">/10</span></span>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${evaluation.accuracy * 10}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Clarity</span>
                  <span className="font-extrabold text-foreground text-base">{evaluation.clarity} <span className="text-xs text-muted-foreground font-normal">/10</span></span>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${evaluation.clarity * 10}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Depth</span>
                  <span className="font-extrabold text-foreground text-base">{evaluation.depth} <span className="text-xs text-muted-foreground font-normal">/10</span></span>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${evaluation.depth * 10}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-900/80 text-xs leading-relaxed space-y-2">
                  <p className="font-bold text-primary flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" /> Strengths & Feedback:
                  </p>
                  <p className="text-slate-400">{evaluation.feedback}</p>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl text-xs leading-relaxed space-y-2">
                  <p className="font-bold text-amber-500 flex items-center gap-1">
                    <Lightbulb className="h-3.5 w-3.5" /> Suggested Improvement:
                  </p>
                  <p className="text-slate-400">{evaluation.suggestedImprovement}</p>
                </div>
              </div>

            </div>
          )}

        </CardContent>

        {isEvaluated && (
          <CardFooter className="pt-4 pb-6 border-t border-slate-100 dark:border-slate-800">
            <Button
              onClick={handleNextRound}
              className="ml-auto text-white bg-primary hover:bg-primary/95 gap-1 shadow-md shadow-primary/10"
            >
              {currentIdx < 4 ? "Proceed to Next Round" : "Generate Final Interview Report"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default InterviewBoard;
