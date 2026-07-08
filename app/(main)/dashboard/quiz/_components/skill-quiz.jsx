"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { generateSkillQuiz, gradeConceptualQuestion, addSkillToProfile, saveSkillQuizResult } from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Brain, Sparkles, Clock, BookOpen, ChevronRight, CheckCircle2, ArrowLeft, RefreshCw } from "lucide-react";

const SkillQuiz = ({ user, skill }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [quizData, setQuizData] = useState(null);
  const [error, setError] = useState(null);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(Array(7).fill(""));
  const [grading, setGrading] = useState(false);
  const [conceptualGrades, setConceptualGrades] = useState({}); // { 5: { score, feedback }, 6: { score, feedback } }
  
  const [finished, setFinished] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);
  const [skillAdded, setSkillAdded] = useState(false);

  const loadQuiz = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateSkillQuiz(skill, user?.targetRole || "Software Developer");
      setQuizData(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [skill]);

  const handleMCQAnswer = (val) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = val;
    setAnswers(newAnswers);
  };

  const handleConceptualText = (e) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = e.target.value;
    setAnswers(newAnswers);
  };

  const handleGradeConceptual = async () => {
    const answer = answers[currentIdx]?.trim();
    if (!answer) {
      toast.warning("Please type your answer before grading.");
      return;
    }

    setGrading(true);
    try {
      const questionData = quizData.conceptual[currentIdx - 5];
      const result = await gradeConceptualQuestion(
        questionData.question,
        answer,
        questionData.idealAnswer
      );
      
      setConceptualGrades({
        ...conceptualGrades,
        [currentIdx]: {
          score: result.score,
          feedback: result.feedback
        }
      });
      toast.success("Response graded successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Grading failed. Please try again.");
    } finally {
      setGrading(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < 6) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setFinished(true);
    }
  };

  const handleAddSkill = async (finalScore) => {
    setSavingSkill(true);
    try {
      const [addRes] = await Promise.all([
        addSkillToProfile(skill),
        saveSkillQuizResult(skill, finalScore ?? 0),
      ]);
      if (addRes.success) {
        setSkillAdded(true);
        toast.success(`Success! ${skill} has been added to your profile. Your readiness score is updated.`);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to add skill.");
    } finally {
      setSavingSkill(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">
          SPIKE AI is formulating quiz questions for {skill}...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20">
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Quiz</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button onClick={loadQuiz} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (finished) {
    // Calculate final score
    let mcqCorrect = 0;
    quizData.mcqs.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) {
        mcqCorrect++;
      }
    });

    const conceptualScoreSum = (conceptualGrades[5]?.score || 0) + (conceptualGrades[6]?.score || 0);
    // Grade conceptual questions out of 5 total points (average scaled down)
    const conceptualPoints = conceptualScoreSum / 4; // max score of 20 scaled to 5 points
    const finalScoreFloat = mcqCorrect + conceptualPoints;
    const finalScore = Math.min(100, Math.round(finalScoreFloat));

    // Determine Skill Level
    let skillLevel = "Beginner";
    if (finalScore >= 8) {
      skillLevel = "Advanced";
    } else if (finalScore >= 5) {
      skillLevel = "Intermediate";
    }

    // Dynamic Recommendation
    let recommendation = `Review the core API structure and complete advanced practice labs for ${skill}.`;
    if (finalScore >= 8) {
      recommendation = `Excellent work! Explore advanced optimization, system architectures and project integration.`;
    } else if (finalScore < 5) {
      recommendation = `Focus on basic definitions, syntax tutorials and introductory courses for ${skill}.`;
    }

    const readinessImpact = 3; // +3% standard impact
    const passed = finalScore >= 6;

    return (
      <Card className="border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all">
        <div className="h-2 bg-gradient-to-r from-primary/80 to-primary" />
        <CardHeader className="text-center space-y-1">
          <div className="flex justify-center text-primary mb-2">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <CardTitle className="text-3xl font-extrabold">{skill} Quiz Completed</CardTitle>
          <CardDescription>Lightweight Knowledge Validation Results</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 max-w-md mx-auto">
          
          {/* Score display */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Your Score</p>
            <p className="text-5xl font-extrabold text-foreground">{finalScore} <span className="text-xl text-slate-500 font-normal">/ 10</span></p>
            <p className="text-xs text-muted-foreground mt-2">
              {mcqCorrect}/5 MCQs correct + {conceptualScoreSum}/20 conceptual score
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Skill Level</span>
              <p className="font-extrabold text-sm text-foreground mt-0.5">{skillLevel}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Readiness Impact</span>
              <p className="font-extrabold text-sm text-green-600 dark:text-green-400 mt-0.5">+{readinessImpact}% Score</p>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t text-sm">
            <p className="text-xs font-semibold text-muted-foreground uppercase">AI Learning Recommendation</p>
            <p className="text-foreground leading-relaxed text-xs">{recommendation}</p>
          </div>

          {passed && !skillAdded && (
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-xs text-primary leading-relaxed text-center">
              🎉 You passed! Click below to add this skill to your profile and update your Readiness Score.
            </div>
          )}

          {skillAdded && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-xs text-green-600 dark:text-green-400 leading-relaxed text-center font-medium">
              ✓ Skill added! Your profile readiness is updated.
            </div>
          )}

        </CardContent>
        <CardFooter className="flex flex-col gap-3 max-w-md mx-auto pt-4 pb-6">
          {passed && !skillAdded && (
            <Button 
              className="w-full gap-2 text-white bg-primary hover:bg-primary/95" 
              onClick={() => handleAddSkill(finalScore)}
              disabled={savingSkill}
            >
              {savingSkill ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding to profile...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Add Skill to Profile
                </>
              )}
            </Button>
          )}

          <Link href="/dashboard" className="w-full">
            <Button variant="outline" className="w-full gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </CardFooter>
      </Card>
    );
  }

  const isMCQ = currentIdx < 5;
  const mcq = isMCQ ? quizData.mcqs[currentIdx] : null;
  const conceptual = !isMCQ ? quizData.conceptual[currentIdx - 5] : null;

  return (
    <div className="space-y-4">
      <Link 
        href="/dashboard" 
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Industry Insights
      </Link>

      <Card className="border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-primary/80 to-primary" />
        <CardHeader>
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Brain className="h-3.5 w-3.5 text-primary" />
              {skill} Knowledge Validation
            </span>
            <span className="font-semibold text-primary">Question {currentIdx + 1} of 7</span>
          </div>
          <Progress value={((currentIdx) / 7) * 100} className="h-1.5 bg-slate-200 dark:bg-slate-800" />
          <CardTitle className="text-xl font-bold text-foreground mt-4 leading-snug">
            {isMCQ ? mcq.question : conceptual.question}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {isMCQ ? (
            // MCQ Selection
            <RadioGroup 
              className="space-y-2.5"
              onValueChange={handleMCQAnswer}
              value={answers[currentIdx]}
            >
              {mcq.options.map((option, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-900/35 hover:bg-slate-100 dark:hover:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-900 cursor-pointer transition-colors"
                  onClick={() => handleMCQAnswer(option)}
                >
                  <RadioGroupItem value={option} id={`opt-${idx}`} className="text-primary border-primary shrink-0" />
                  <Label htmlFor={`opt-${idx}`} className="flex-1 cursor-pointer font-medium text-sm text-foreground leading-normal">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          ) : (
            // Conceptual Essay Input
            <div className="space-y-3">
              {!conceptualGrades[currentIdx] ? (
                <>
                  <Textarea
                    placeholder="Type your explanation here..."
                    className="min-h-[120px] rounded-xl border-slate-200 dark:border-slate-800 focus-visible:ring-primary leading-relaxed text-sm"
                    value={answers[currentIdx]}
                    onChange={handleConceptualText}
                    disabled={grading}
                  />
                  <Button 
                    onClick={handleGradeConceptual} 
                    disabled={grading || !answers[currentIdx]?.trim()}
                    className="gap-2 text-white bg-primary hover:bg-primary/95 text-xs h-9 px-4 shrink-0"
                  >
                    {grading ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        AI Grading Response...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Grade Answer
                      </>
                    )}
                  </Button>
                </>
              ) : (
                // Conceptual Graded View
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-900/80 text-sm space-y-2">
                    <div className="flex justify-between items-center border-b pb-2 mb-2">
                      <span className="font-bold text-foreground">Your Submission</span>
                      <Badge className="bg-primary/20 text-primary border-none font-bold">
                        Score: {conceptualGrades[currentIdx].score} / 10
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-300 italic">"{answers[currentIdx]}"</p>
                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
                    <p className="text-xs font-semibold text-primary">AI Evaluation Feedback:</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{conceptualGrades[currentIdx].feedback}</p>
                  </div>

                  <div className="bg-slate-950/20 border border-dashed rounded-xl p-4 text-xs space-y-1">
                    <p className="font-bold text-foreground flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Ideal Reference Concepts:
                    </p>
                    <p className="text-slate-400 leading-relaxed">{conceptual.idealAnswer}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button
            onClick={handleNext}
            className="ml-auto text-white gap-1"
            disabled={
              isMCQ 
                ? !answers[currentIdx] 
                : !conceptualGrades[currentIdx]
            }
          >
            {currentIdx < 6 ? "Next Question" : "Finish Quiz"}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default SkillQuiz;
