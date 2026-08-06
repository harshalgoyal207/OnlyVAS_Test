"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitAssessment } from "@/actions/assessments";
import { Trophy, CheckCircle, ArrowRight, ChevronLeft } from "lucide-react";
import Link from "next/link";

const QUIZ_DATA = {
  "english": [
    { q: "Choose the correct sentence:", options: ["He don't like coffee.", "He doesn't likes coffee.", "He doesn't like coffee.", "He not like coffee."], answer: 2 },
    { q: "What is the synonym of 'Accomplish'?", options: ["Fail", "Achieve", "Start", "Destroy"], answer: 1 },
    { q: "Select the correct spelling:", options: ["Acommodation", "Accommodation", "Accomodation", "Acomodation"], answer: 1 }
  ],
  "customer-support": [
    { q: "A customer is angry about a late delivery. What is your first response?", options: ["Tell them it's the shipping company's fault.", "Apologize and ask for their order number to investigate.", "Ignore the message.", "Tell them to wait another week."], answer: 1 },
    { q: "What does 'SLA' stand for?", options: ["Service Level Agreement", "Standard Legal Action", "Support Line Access", "System Login Area"], answer: 0 },
  ],
  "sales": [
    { q: "When a prospect says 'It's too expensive', this is an example of:", options: ["A buying signal", "An objection", "A close", "A referral"], answer: 1 },
  ],
  "management": [
    { q: "What is the primary purpose of a daily stand-up meeting?", options: ["To complain about management", "To discuss status and blockages", "To fire underperforming employees", "To write code together"], answer: 1 }
  ]
};

export default function QuizPage({ params }: { params: { testId: string } }) {
  const router = useRouter();
  const testId = params.testId;
  const questions = QUIZ_DATA[testId as keyof typeof QUIZ_DATA];
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number, badge: string } | null>(null);

  if (!questions) {
    return <div className="p-12 text-center text-xl font-bold">Test not found.</div>;
  }

  const handleSelect = (optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestionIndex]: optionIndex }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    setIsSubmitting(true);
    let correctCount = 0;
    
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) correctCount++;
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const title = testId.replace("-", " ");
    
    const res = await submitAssessment(title, score);
    if (res.success) {
      setResult({ score: res.score!, badge: res.badge! });
    } else {
      alert("Error saving test result");
    }
    setIsSubmitting(false);
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto py-12 flex flex-col items-center text-center space-y-6">
        <div className="w-24 h-24 bg-brand-cyan/20 rounded-full flex items-center justify-center">
          <Trophy className="w-12 h-12 text-brand-cyan" />
        </div>
        <h1 className="text-4xl font-black text-brand-navy">Test Completed!</h1>
        
        <div className="bg-white p-8 rounded-2xl border shadow-sm w-full space-y-4">
          <div className="text-sm font-bold text-brand-navy/50 uppercase tracking-wider">Your Score</div>
          <div className="text-6xl font-black text-brand-navy">{result.score}%</div>
          
          <div className="pt-4 border-t border-slate-100 flex flex-col items-center">
            <div className="text-sm font-bold text-brand-navy/50 uppercase tracking-wider mb-2">Badge Earned</div>
            <div className={`inline-flex px-6 py-2 rounded-full font-black text-xl border-2 ${
              result.badge === "PLATINUM" ? "bg-slate-800 text-slate-100 border-slate-700" :
              result.badge === "GOLD" ? "bg-yellow-100 text-yellow-800 border-yellow-300" :
              result.badge === "SILVER" ? "bg-slate-100 text-slate-800 border-slate-300" :
              "bg-orange-100 text-orange-800 border-orange-300"
            }`}>
              {result.badge}
            </div>
          </div>
        </div>
        
        <Link 
          href="/dashboard/assessments"
          className="px-8 py-3 bg-brand-navy text-white font-bold rounded-xl hover:bg-brand-navy/90 transition-colors"
        >
          Back to Assessments
        </Link>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <Link href="/dashboard/assessments" className="inline-flex items-center gap-2 text-sm font-bold text-brand-navy/50 hover:text-brand-navy">
        <ChevronLeft className="w-4 h-4" /> Exit Test
      </Link>

      <div className="space-y-4">
        <div className="flex justify-between text-sm font-bold text-brand-navy/60">
          <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-cyan transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border shadow-sm space-y-8">
        <h2 className="text-2xl font-bold text-brand-navy">{currentQ.q}</h2>
        
        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedAnswers[currentQuestionIndex] === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center ${
                  isSelected 
                    ? "border-brand-navy bg-brand-navy/5 text-brand-navy font-bold" 
                    : "border-slate-100 hover:border-brand-navy/30 text-brand-navy/70"
                }`}
              >
                {opt}
                {isSelected && <CheckCircle className="w-5 h-5 text-brand-navy" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={selectedAnswers[currentQuestionIndex] === undefined || isSubmitting}
          className="flex items-center gap-2 px-8 py-3 bg-brand-navy text-white font-bold rounded-xl hover:bg-brand-navy/90 transition-colors disabled:opacity-50"
        >
          {currentQuestionIndex < questions.length - 1 ? (
            <>Next Question <ArrowRight className="w-4 h-4" /></>
          ) : (
            <>{isSubmitting ? "Submitting..." : "Finish Test"} <CheckCircle className="w-4 h-4" /></>
          )}
        </button>
      </div>
    </div>
  );
}
