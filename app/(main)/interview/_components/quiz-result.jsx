"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, TrendingUp } from "lucide-react";
import Link from "next/link";

const QuizResult = ({ result, onStartNew, source }) => {
  const score = result.quizScore || 0;
  const totalQuestions = result.questions?.length || 10;
  const correctAnswers = Math.round((score / 100) * totalQuestions);

  const getScoreColor = () => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreFeedback = () => {
    if (score >= 90) return "Outstanding! You're well-prepared for interviews.";
    if (score >= 80) return "Great job! You have solid knowledge in this area.";
    if (score >= 70) return "Good effort! Keep practicing to improve further.";
    if (score >= 60) return "You're on the right track. Review the explanations and try again.";
    return "Keep practicing! Review the concepts and take another quiz.";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quiz Complete!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Score Display */}
          <div className="text-center space-y-2">
            <div className={`text-6xl font-bold ${getScoreColor()}`}>
              {Math.round(score)}%
            </div>
            <p className="text-lg text-muted-foreground">
              {correctAnswers} out of {totalQuestions} correct
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              {getScoreFeedback()}
            </p>
          </div>

          {/* Improvement Tip */}
          {result.imprvementTip && (
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex gap-3">
                <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100">Improvement Tip</p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                    {result.imprvementTip}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Question Review */}
          {result.questions && result.questions.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Question Review</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {result.questions.map((q, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-muted rounded-lg text-sm"
                  >
                    {q.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">Q{index + 1}: {q.question}</p>
                      {!q.isCorrect && (
                        <div className="mt-1 space-y-1 text-xs">
                          <p className="text-red-600">Your answer: {q.userAnswer}</p>
                          <p className="text-green-600">Correct answer: {q.answer}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={onStartNew} className="w-full sm:w-auto">
          Take Another Quiz
        </Button>
        {source === "dashboard" && (
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              Back to Dashboard
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default QuizResult;
