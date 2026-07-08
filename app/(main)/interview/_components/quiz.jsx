"use client"

import { generateQuiz, saveQuizResult } from "@/actions/interview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import useFetch from "@/hooks/use-fetch";
import { Loader2, Sparkles, Brain, Target, Award, BookOpen, Clock } from "lucide-react";
import QuizResult from "./quiz-result";
import { Badge } from "@/components/ui/badge";

import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";
import { toast } from "sonner";

const Quiz = ({ user, practice = "" }) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [showExplanation, setShowExplanation] = useState(false);
    const [source, setSource] = useState("");

    const {
        loading: generatingQuiz,
        error: quizError,
        fn: generatingQuizfn,
        data: quizData,
    } = useFetch(generateQuiz);

    const {
        loading: savingResult,
        fn: saveQuizResultFn,
        data: resultData,
        setData: setResultData,
    }= useFetch(saveQuizResult);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            setSource(params.get("source") || "");
        }
    }, []);

    useEffect(() => {
        if (quizData) {
            setAnswers(new Array(quizData.length).fill(null));
        }
    }, [quizData]);

    const handleAnswer = (answer) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = answer;
        setAnswers(newAnswers);
    };

    const handleNext = ()=>{
        if(currentQuestion < quizData.length - 1){
            setCurrentQuestion(currentQuestion + 1);
            setShowExplanation(false);
        }else{
            finishQuiz();
        }
    };

    const calculateScore = () => {
        let correct = 0;
        answers.forEach((answer, index) => {
            if(answer === quizData[index].correctAnswer){
                correct++;
            }
        });
        return (correct / quizData.length) * 100;
    };

    const finishQuiz = async() => {
        const score = calculateScore();

        try{
            await saveQuizResultFn(quizData, answers, score);
            toast.success("Quiz Completed!");
        }
        catch(error){
            toast.error(error.message || "Failed to save quiz results");
        }
    };

    const startNewQuiz =() => {
        setCurrentQuestion(0);
        setAnswers([]);
        setShowExplanation(false);
        generatingQuizfn(practice);
        setResultData(null);
    };

    if (generatingQuiz) {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
                <BarLoader className="mt-4" width={"100%"} color="gray" />
                <p className="text-sm text-muted-foreground animate-pulse">
                    SPIKE AI is compiling tailored interview questions for you...
                </p>
            </div>
        );
    }

    if(resultData){
        return(
            <div className="mx-2">
                <QuizResult result={resultData} onStartNew={startNewQuiz} source={source} />
            </div>
        );
    }

    if (!quizData) {
        return (
            <Card className="mx-2 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
                <div className="h-2 bg-gradient-to-r from-primary/80 to-primary" />
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2 text-primary">
                        <Brain className="h-5 w-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">AI Assessment Engine</span>
                    </div>
                    <CardTitle className="text-2xl font-extrabold tracking-tight">
                        {practice ? `Practice Quiz: ${practice}` : "Ready to test your Knowledge"}
                    </CardTitle>
                    <CardDescription>
                        {practice 
                            ? `Verify your expertise specifically on ${practice} aligned to your career goals.` 
                            : `A comprehensive technical review based on your chosen career path.`}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-900/80 space-y-3">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {practice 
                                ? `This quiz contains 10 questions focusing specifically on the skill `
                                : `This quiz contains 10 questions specific to your target role as a `}
                            <strong className="text-foreground">{practice || (user?.targetRole || "Software Developer")}</strong>
                            {practice ? ` designed for the ` : ` at the `}
                            <strong className="text-foreground">{user?.experienceLevel || "Fresher"}</strong> level.
                        </p>

                        <div className="flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5 font-medium">
                                <Clock className="h-4 w-4 text-primary" />
                                15 Minutes
                            </span>
                            <span className="flex items-center gap-1.5 font-medium">
                                <BookOpen className="h-4 w-4 text-primary" />
                                10 Questions
                            </span>
                            <span className="flex items-center gap-1.5 font-medium">
                                <Award className="h-4 w-4 text-primary" />
                                Instant AI Feedback
                            </span>
                        </div>
                    </div>

                    {user?.skills && user.skills.length > 0 && !practice && (
                        <div className="space-y-2">
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Covered Core Skills:</p>
                            <div className="flex flex-wrap gap-1.5">
                                {user.skills.slice(0, 8).map((skill, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    {quizError && (
                        <div className="p-3 bg-red-100/50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                            {quizError.message || "Failed to generate quiz. Please try again."}
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <Button 
                        className="w-full gap-2 text-white bg-primary hover:bg-primary/95 transition-all text-base py-6" 
                        onClick={() => generatingQuizfn(practice)} 
                        disabled={generatingQuiz}
                    >
                        <Sparkles className="h-4 w-4" />
                        {generatingQuiz ? "Generating questions..." : "Start Quiz"}
                    </Button>
                </CardFooter>
            </Card>
        );
    }

    const question = quizData[currentQuestion];

    return <Card className="mx-2 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-primary/80 to-primary" />
        <CardHeader>
            <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                <span>🎯 {practice ? `Practice: ${practice}` : `Target: ${user?.targetRole || "Software Developer"}`}</span>
                <span className="font-semibold text-primary">Question {currentQuestion + 1} of {quizData.length}</span>
            </div>
            <CardTitle className="text-lg font-bold text-foreground mt-1">
                {question.question}
            </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <RadioGroup className="space-y-2.5"
            onValueChange={handleAnswer}
            value={answers[currentQuestion]}>
                {question.options.map((option, index) => {
                    return (
                        <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-900/30 hover:bg-slate-100 p-3 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer transition-colors" key={index}>
                            <RadioGroupItem value={option} id={`option-${index}`} className="text-primary border-primary" />
                            <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer font-medium text-sm text-foreground">{option}</Label>
                        </div>
                    );
                })}

            </RadioGroup>

            {showExplanation && (
                <div className="mt-4 p-4 bg-muted rounded-xl border border-dashed text-sm"> 
                    <p className="font-bold text-foreground mb-1 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-primary" />
                        AI Explanation:
                    </p>
                    <p className="text-muted-foreground leading-relaxed">{question.explanation}</p>
                </div>
            )}

        </CardContent>
        <CardFooter className="pt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
                {!showExplanation && (
                    <Button
                        onClick={()=> setShowExplanation(true)}
                        variant="outline"
                        disabled={!answers[currentQuestion]}
                        className="font-medium"
                        >
                            Show Explanation
                    </Button>
                )}

                    <Button
                        onClick={handleNext}
                        className="ml-auto text-white gap-1"
                        disabled={!answers[currentQuestion] || savingResult}
                       >
                        {savingResult && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                        )}
                        {currentQuestion < quizData.length - 1
                            ? "Next Question"
                            : "Finish Quiz"}
                    </Button>
        </CardFooter>
    </Card>;
};

export default Quiz;