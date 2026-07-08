"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Bot,
  Clipboard,
  Download,
  ExternalLink,
  Loader2,
  Save,
  Sparkles,
  CheckCircle2,
  Target,
  FileText,
  FileCheck2,
  RefreshCw,
  Pencil,
  Calendar,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  generateCoverLetter,
  saveCoverLetter,
} from "@/actions/cover-letter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";

const starterLetter = `Dear Hiring Manager,

I am excited to apply for the role because it aligns with my experience, skills, and career focus.

In my recent work, I have built a track record of solving practical business problems, collaborating across teams, and delivering outcomes with clear ownership.

I would welcome the opportunity to discuss how my background can support your team.

Sincerely,
Your Name`;

const templates = [
  { id: "modern", name: "Modern Standard", accent: "#3B82F6" },
  { id: "executive", name: "Executive Professional", accent: "#0F766E" },
  { id: "creative", name: "Creative Tech", accent: "#7C3AED" },
  { id: "minimal", name: "Minimalist Slate", accent: "#475569" },
];

const templateStyles = {
  modern: "font-sans border-t-4 border-blue-500",
  executive: "font-serif border-t-4 border-teal-600",
  creative: "font-mono border-l-4 border-purple-500 bg-purple-500/5",
  minimal: "font-sans border border-slate-200 text-slate-800",
};

export default function CoverLetterBuilder({ initialLetter, activeResume, user }) {
  const [content, setContent] = useState(initialLetter?.content || starterLetter);
  const [form, setForm] = useState({
    companyName: initialLetter?.companyName || "",
    jobTitle: initialLetter?.jobTitle || "",
    hiringManager: initialLetter?.hiringManager || "",
    tone: "professional",
    jobDescription: initialLetter?.jobDescription || "",
    length: "standard",
  });
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const [saveStatus, setSaveStatus] = useState("Saved");

  // Resume Integration States
  const [resumeSource, setResumeSource] = useState("profile");
  const [customResumeText, setCustomResumeText] = useState(activeResume?.content || "");
  const [isSourceDialogOpen, setIsSourceDialogOpen] = useState(false);
  const [tempSource, setTempSource] = useState("profile");
  const [tempCustomText, setTempCustomText] = useState(activeResume?.content || "");

  // Sync state if active resume content changes/loads
  useEffect(() => {
    if (activeResume?.content) {
      setCustomResumeText((prev) => prev || activeResume.content);
      setTempCustomText((prev) => prev || activeResume.content);
    }
  }, [activeResume]);

  const resumeName = useMemo(() => {
    if (resumeSource === "custom") {
      return "Custom_Resume";
    }
    if (user?.name) {
      return `${user.name.trim().replace(/\s+/g, "_")}_Resume`;
    }
    if (user?.email) {
      const prefix = user.email.split("@")[0];
      return `${prefix.replace(/[^a-zA-Z0-9]+/g, "_")}_Resume`;
    }
    return "Profile_Resume";
  }, [user, resumeSource]);

  const resumeDate = useMemo(() => {
    if (resumeSource === "custom") {
      return "Pasted Just Now";
    }
    if (activeResume?.updatedAt) {
      return new Date(activeResume.updatedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
    return "Never Updated";
  }, [activeResume, resumeSource]);

  const {
    loading: generating,
    fn: generateCoverLetterFn,
    data: generatedLetter,
  } = useFetch(generateCoverLetter);
  const {
    loading: saving,
    fn: saveCoverLetterFn,
    data: savedLetter,
  } = useFetch(saveCoverLetter);

  const activeLetter = savedLetter || generatedLetter || initialLetter;

  useEffect(() => {
    if (generatedLetter) {
      setContent(generatedLetter.content);
      setForm((current) => ({
        ...current,
        companyName: generatedLetter.companyName,
        jobTitle: generatedLetter.jobTitle,
        jobDescription: generatedLetter.jobDescription || "",
      }));
      setSaveStatus("Saved");
      toast.success("Cover letter generated successfully!");
    }
  }, [generatedLetter]);

  useEffect(() => {
    if (savedLetter) {
      setContent(savedLetter.content);
      setSaveStatus("Saved");
      toast.success("Cover letter saved successfully!");
    }
  }, [savedLetter]);

  // Track Unsaved changes
  useEffect(() => {
    const hasChanged = content !== (activeLetter?.content || starterLetter) ||
      form.companyName !== (activeLetter?.companyName || "") ||
      form.jobTitle !== (activeLetter?.jobTitle || "") ||
      form.hiringManager !== (activeLetter?.hiringManager || "") ||
      form.jobDescription !== (activeLetter?.jobDescription || "");

    if (hasChanged && saveStatus === "Saved") {
      setSaveStatus("Unsaved changes");
    }
  }, [content, form, activeLetter, saveStatus]);

  // Debounced autosave
  useEffect(() => {
    if (saveStatus !== "Unsaved changes") return;
    if (!form.companyName.trim() || !form.jobTitle.trim()) return;

    const timer = setTimeout(async () => {
      setSaveStatus("Saving...");
      try {
        await saveCoverLetterFn({ ...form, content });
        setSaveStatus("Saved");
      } catch (err) {
        setSaveStatus("Error saving");
        toast.error("Failed to autosave cover letter");
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [content, form, saveStatus, saveCoverLetterFn]);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validateRequired = () => {
    if (!form.companyName || !form.jobTitle || !form.jobDescription) {
      toast.error("Company, job title, and job description are required");
      return false;
    }
    return true;
  };

  const handleGenerate = () => {
    if (!validateRequired()) return;

    const sourceContent = resumeSource === "profile" 
      ? activeResume?.content 
      : customResumeText;

    if (!sourceContent || sourceContent.trim().length < 50) {
      toast.error(
        resumeSource === "profile" 
          ? "No profile resume found. Please create one or switch to Custom Source."
          : "Please enter your custom resume content first."
      );
      return;
    }

    generateCoverLetterFn({
      ...form,
      customResumeContent: sourceContent,
    });
  };

  const handleSave = () => {
    if (!form.companyName || !form.jobTitle) {
      toast.error("Company and job title are required");
      return;
    }
    saveCoverLetterFn({ ...form, content });
  };

  const copyLetter = async () => {
    await navigator.clipboard.writeText(content);
    toast.success("✓ Cover Letter copied successfully");
  };

  const downloadPdf = async () => {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const element = document.getElementById("cover-letter-paper-pdf");
      if (!element) {
        toast.error("Error generating PDF preview.");
        return;
      }

      const toastId = toast.loading("Generating PDF...");

      const canvas = await html2canvas(element, {
        scale: 2.0,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF("p", "pt", "a4");
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `${form.companyName}-${form.jobTitle}-cover-letter.pdf`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");

      pdf.save(fileName);
      toast.success("✓ Cover Letter PDF downloaded successfully!", { id: toastId });
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  
  const letterScore = useMemo(() => {
    if (!content || content.trim().length < 50) return 0;
    
    let score = 55; // Base score
    
    // 1. Length Evaluation
    if (form.length === "short") {
      if (wordCount >= 150 && wordCount <= 200) score += 12;
      else if ((wordCount >= 130 && wordCount < 150) || (wordCount > 200 && wordCount <= 225)) score += 6;
    } else if (form.length === "detailed") {
      if (wordCount >= 300 && wordCount <= 450) score += 12;
      else if ((wordCount >= 275 && wordCount < 300) || (wordCount > 450 && wordCount <= 485)) score += 6;
    } else {
      // Standard (200-300)
      if (wordCount >= 200 && wordCount <= 300) score += 12;
      else if ((wordCount >= 180 && wordCount < 200) || (wordCount > 300 && wordCount <= 330)) score += 6;
    }

    // 2. Paragraph & Formatting Structure
    const paragraphs = content.split("\n\n").filter(p => p.trim().length > 0);
    if (paragraphs.length >= 3 && paragraphs.length <= 5) score += 10;
    else if (paragraphs.length > 5) score += 5;
    
    // Deduct for bullets/list style (prose is preferred in cover letters)
    const hasBullets = /^\s*[-*•\d+.]/m.test(content);
    if (hasBullets) score -= 8;

    // 3. Greeting and Sign-off
    const contentLower = content.toLowerCase();
    if (contentLower.includes("dear") || contentLower.includes("hiring manager") || contentLower.includes("hello")) {
      score += 5;
    }
    if (contentLower.includes("sincerely") || contentLower.includes("regards") || contentLower.includes("respectfully")) {
      score += 5;
    }

    // 4. Personalization & Target Role Mentions
    if (form.companyName) {
      const companyCount = (contentLower.match(new RegExp(form.companyName.toLowerCase(), "g")) || []).length;
      if (companyCount >= 2) score += 10;
      else if (companyCount === 1) score += 5;
    }
    if (form.jobTitle && contentLower.includes(form.jobTitle.toLowerCase())) {
      score += 8;
    }

    // 5. Metrics/Achievements Heuristic
    const hasMetrics = /\b\d+(?:%|\s+percent|\s+years|\s+million|\s+users|\b)/i.test(content);
    if (hasMetrics) score += 5;

    // 6. Overuse/AI Filler penalties
    const skillsMatches = (contentLower.match(/\bskills\b/g) || []).length;
    if (skillsMatches > 2) score -= 5;

    const fillerMatches = (contentLower.match(/\b(proficient|capabilities|blend|highly|possess)\b/g) || []).length;
    if (fillerMatches > 3) score -= 5;

    return Math.max(0, Math.min(96, score));
  }, [content, wordCount, form.length, form.companyName, form.jobTitle]);

  const atsMatch = useMemo(() => {
    if (!form.jobDescription || !content) return 0;
    
    // Extract unique lowercase words of length 4+ from JD
    const jdWords = form.jobDescription.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
    const uniqueJdWords = Array.from(new Set(jdWords)).filter(
      (w) => !["with", "from", "that", "this", "have", "your", "their", "about", "could", "would"].includes(w)
    ).slice(0, 30);
    
    if (uniqueJdWords.length === 0) return 0;
    
    const letterLower = content.toLowerCase();
    const matches = uniqueJdWords.filter(word => letterLower.includes(word));
    
    const rawMatchPercent = (matches.length / uniqueJdWords.length) * 100;
    
    // Make it tougher:
    // Base score is 35%. Keyword match scales up to 42% (total 77%).
    let score = 35 + Math.round((rawMatchPercent / 100) * 42);
    
    // Personalization bonus (up to 8%)
    if (form.companyName && letterLower.includes(form.companyName.toLowerCase())) score += 4;
    if (form.jobTitle && letterLower.includes(form.jobTitle.toLowerCase())) score += 4;
    
    // Metrics bonus (up to 4%)
    const hasMetrics = /\b\d+(?:%|\s+percent|\s+years|\b)/i.test(content);
    if (hasMetrics) score += 4;
    
    // Content variance (adds realistic detail)
    const variance = (content.length % 4); // 0 to 3
    
    const finalScore = Math.min(93, score + variance);
    return finalScore;
  }, [content, form.jobDescription, form.companyName, form.jobTitle]);

  const aiInsights = useMemo(() => {
    const strengths = [];
    const improvements = [];
    const contentLower = content.toLowerCase();

    // 1. Length check
    if (form.length === "short") {
      if (wordCount >= 150 && wordCount <= 200) {
        strengths.push("Ideal short letter length (150-200 words).");
      } else {
        improvements.push(`Adjust length to fit the target of 150-200 words (current: ${wordCount}).`);
      }
    } else if (form.length === "detailed") {
      if (wordCount >= 300 && wordCount <= 450) {
        strengths.push("Ideal detailed letter length (300-450 words).");
      } else {
        improvements.push(`Adjust length to fit the target of 300-450 words (current: ${wordCount}).`);
      }
    } else {
      if (wordCount >= 200 && wordCount <= 300) {
        strengths.push("Ideal standard letter length (200-300 words).");
      } else {
        improvements.push(`Adjust length to fit the target of 200-300 words (current: ${wordCount}).`);
      }
    }

    // 2. Greeting check
    if (contentLower.includes("dear") || contentLower.includes("hiring manager")) {
      strengths.push("Professional salutation included.");
    } else {
      improvements.push("Add a professional opening greeting (e.g. 'Dear Hiring Manager,').");
    }

    // 3. Company & Role mention
    if (form.companyName) {
      const companyCount = (contentLower.match(new RegExp(form.companyName.toLowerCase(), "g")) || []).length;
      if (companyCount >= 2) {
        strengths.push(`Strong personalization with multiple mentions of ${form.companyName}.`);
      } else if (companyCount === 1) {
        strengths.push(`Mentioned the target company (${form.companyName}).`);
      } else {
        improvements.push(`Mention the target company name (${form.companyName}) in the body.`);
      }
    }
    if (form.jobTitle && contentLower.includes(form.jobTitle.toLowerCase())) {
      strengths.push(`Aligned directly to the ${form.jobTitle} position.`);
    } else {
      improvements.push(`Reference the target job title (${form.jobTitle}) naturally.`);
    }

    // 4. Metrics / Achievements
    const hasMetrics = /\b\d+(?:%|\s+percent|\s+years|\s+million|\s+users|\b)/i.test(content);
    if (hasMetrics) {
      strengths.push("Includes quantifiable metrics or years of impact.");
    } else {
      improvements.push("Add measurable achievements or numbers (e.g., percentages, scale) from your experiences.");
    }

    // 5. Technical details/Skill repetition check
    const skillsMatches = (contentLower.match(/\bskills\b/g) || []).length;
    const techMatches = (contentLower.match(/\b(python|react|node|javascript|sql|numpy|pandas|matplotlib)\b/g) || []).length;
    if (skillsMatches <= 2 && techMatches <= 8) {
      strengths.push("Good balance of skill keywords without technology stuffing.");
    } else {
      improvements.push("Reduce technical list repetition; explain the application of skills instead of listing them.");
    }

    // 6. Sign-off check
    if (contentLower.includes("sincerely") || contentLower.includes("regards") || contentLower.includes("respectfully")) {
      strengths.push("Professional sign-off included.");
    } else {
      improvements.push("Include a professional closing sign-off (e.g. 'Sincerely,').");
    }

    // Deduct for bullets
    const hasBullets = /^\s*[-*•\d+.]/m.test(content);
    if (hasBullets) {
      improvements.push("Convert list items or bullet points into fluid prose paragraphs.");
    }

    return { strengths, improvements };
  }, [content, wordCount, form.length, form.companyName, form.jobTitle]);

  return (
    <div className="space-y-6 px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Cover Letter Builder</h1>
          <p className="mt-2 text-muted-foreground">
            Generate a tailored, ATS-friendly letter, then polish the final draft.
          </p>
        </div>
        {activeLetter?.id && (
          <Button asChild variant="outline" className="h-9">
            <Link href={`/ai-cover-letter/${activeLetter.id}`}>
              <ExternalLink className="h-4 w-4" />
              Open Saved
            </Link>
          </Button>
        )}
      </div>

      {/* Cover Letter Stats Bar */}
      <div className="resume-analytics-header rounded-xl p-4">
        <div className="resume-analytics-grid">
          <div className="resume-analytic-stat">
            <span className="resume-stat-label">Word Count</span>
            <span className="resume-stat-value text-base font-bold">{wordCount} words</span>
          </div>
          <div className="resume-analytic-stat">
            <span className="resume-stat-label">Letter Score</span>
            <span className="resume-stat-value text-base font-bold flex items-center gap-1">
              <FileCheck2 className="h-4 w-4 text-blue-400" /> {letterScore}/100
            </span>
          </div>
          <div className="resume-analytic-stat">
            <span className="resume-stat-label">ATS Match</span>
            <span className="resume-stat-value text-base font-bold text-emerald-500 flex items-center gap-1">
              <Target className="h-4 w-4 text-emerald-400" /> {atsMatch}%
            </span>
          </div>
          <div className="resume-analytic-stat">
            <span className="resume-stat-label">Template Design</span>
            <span className="resume-stat-value text-base font-bold">{selectedTemplate.name}</span>
          </div>
          <div className="resume-analytic-stat">
            <span className="resume-stat-label">Last Saved Status</span>
            <span className="resume-stat-value text-xs text-muted-foreground font-semibold">
              {saveStatus === "Saving..." ? "Saving..." :
               saveStatus === "Unsaved changes" ? "Unsaved changes" :
               "Saved just now"}
            </span>
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      {content && content !== starterLetter && (
        <Card className="border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#121212] shadow-xs">
          <CardHeader className="py-3 px-4 border-b border-black/[0.06] dark:border-white/[0.06] bg-slate-50/50 dark:bg-black/20">
            <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-blue-500">
              <Bot className="h-4 w-4" />
              AI Insights & Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 grid gap-4 md:grid-cols-2 text-xs">
            <div className="space-y-2">
              <h4 className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Strengths ({aiInsights.strengths.length})
              </h4>
              {aiInsights.strengths.length > 0 ? (
                <ul className="space-y-1.5 list-none pl-0">
                  {aiInsights.strengths.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-muted-foreground">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground italic">No strengths identified yet.</p>
              )}
            </div>

            <div className="space-y-2 border-t md:border-t-0 md:border-l border-black/5 dark:border-white/5 pt-3 md:pt-0 md:pl-4">
              <h4 className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Target className="h-3.5 w-3.5 text-amber-500" />
                Suggestions ({aiInsights.improvements.length})
              </h4>
              {aiInsights.improvements.length > 0 ? (
                <ul className="space-y-1.5 list-none pl-0">
                  {aiInsights.improvements.map((imp, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-muted-foreground">
                      <span className="text-amber-500 font-bold">•</span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Your cover letter is fully optimized! ATS-friendly and tailored.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[35fr_65fr] relative">
        <Card className="border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#121212] shadow-sm">
          <CardHeader className="pb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bot className="h-5 w-5 text-blue-500" />
              Job Details
            </CardTitle>
            <CardDescription className="text-xs">
              Aligning cover letter details to your target job role.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {/* Resume Integration Panel */}
            <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/50 dark:bg-black/30 p-3.5 space-y-3 mb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <span>Resume Source</span>
                </div>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">
                  {resumeSource === "profile" ? "Profile" : "Custom"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs border-t border-black/5 dark:border-white/5 pt-2.5">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Resume Used</span>
                  <span className="font-semibold text-foreground truncate block max-w-full" title={resumeName}>
                    {resumeName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Last Updated</span>
                  <span className="font-semibold text-foreground block">
                    {resumeDate}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 text-[11px] h-7 border-black/10 dark:border-white/10 bg-white dark:bg-black/20"
                  onClick={() => {
                    setTempSource(resumeSource);
                    setTempCustomText(customResumeText);
                    setIsSourceDialogOpen(true);
                  }}
                >
                  <Pencil className="h-3 w-3 mr-1" />
                  Change Source
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-xs font-semibold">Company</Label>
              <Input
                id="companyName"
                placeholder="Acme Inc."
                value={form.companyName}
                onChange={(event) => updateForm("companyName", event.target.value)}
                className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobTitle" className="text-xs font-semibold">Job Title</Label>
              <Input
                id="jobTitle"
                placeholder="Product Manager"
                value={form.jobTitle}
                onChange={(event) => updateForm("jobTitle", event.target.value)}
                className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hiringManager" className="text-xs font-semibold">Hiring Manager</Label>
              <Input
                id="hiringManager"
                placeholder="Optional"
                value={form.hiringManager}
                onChange={(event) => updateForm("hiringManager", event.target.value)}
                className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Tone</Label>
                <Select
                  value={form.tone}
                  onValueChange={(value) => updateForm("tone", value)}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10">
                    <SelectValue placeholder="Select tone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="confident">Confident</SelectItem>
                    <SelectItem value="warm">Warm</SelectItem>
                    <SelectItem value="concise">Concise</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Template</Label>
                <Select
                  value={selectedTemplate.id}
                  onValueChange={(value) => setSelectedTemplate(templates.find((t) => t.id === value))}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10">
                    <SelectValue placeholder="Select design" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold">Cover Letter Length</Label>
              <RadioGroup
                value={form.length}
                onValueChange={(value) => updateForm("length", value)}
                className="grid grid-cols-3 gap-2"
              >
                <div>
                  <RadioGroupItem
                    value="short"
                    id="length-short"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="length-short"
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border p-2 hover:bg-slate-50 dark:hover:bg-black/35 cursor-pointer text-center text-[10px] transition-all",
                      form.length === "short"
                        ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400"
                        : "border-black/10 dark:border-white/10 text-muted-foreground bg-transparent"
                    )}
                  >
                    <span className="font-semibold text-foreground">Short</span>
                    <span className="text-muted-foreground text-[9px] mt-0.5">150–200 words</span>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem
                    value="standard"
                    id="length-standard"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="length-standard"
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border p-2 hover:bg-slate-50 dark:hover:bg-black/35 cursor-pointer text-center text-[10px] transition-all",
                      form.length === "standard"
                        ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400"
                        : "border-black/10 dark:border-white/10 text-muted-foreground bg-transparent"
                    )}
                  >
                    <span className="font-semibold text-foreground">Standard</span>
                    <span className="text-muted-foreground text-[9px] mt-0.5">200–300 words</span>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem
                    value="detailed"
                    id="length-detailed"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="length-detailed"
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border p-2 hover:bg-slate-50 dark:hover:bg-black/35 cursor-pointer text-center text-[10px] transition-all",
                      form.length === "detailed"
                        ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400"
                        : "border-black/10 dark:border-white/10 text-muted-foreground bg-transparent"
                    )}
                  >
                    <span className="font-semibold text-foreground">Detailed</span>
                    <span className="text-muted-foreground text-[9px] mt-0.5">300–450 words</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobDescription" className="text-xs font-semibold">Job Description</Label>
              <Textarea
                id="jobDescription"
                className="min-h-36 bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10 text-xs"
                placeholder="Paste key responsibilities and requirements..."
                value={form.jobDescription}
                onChange={(event) => updateForm("jobDescription", event.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold"
                onClick={handleGenerate}
                disabled={generating}
              >
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate From Resume
              </Button>
              
              {content && content !== starterLetter && (
                <Button
                  variant="outline"
                  title="Regenerate alternate draft"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="border-black/10 dark:border-white/10 h-10 w-10 p-0"
                >
                  <RefreshCw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right Editor/Preview Section */}
        <Card className="border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#121212] p-6 shadow-sm relative min-h-[500px]">
          {/* AI Loader Overlay */}
          {generating && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-xs rounded-lg animate-fade-in text-white gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-blue-400" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold">Generating AI Cover Letter...</h3>
                <p className="text-xs text-slate-400 max-w-xs px-4">Gemini is parsing the job description and aligning it with your resume skills...</p>
              </div>
              <div className="w-48 bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full animate-progress-bar rounded-full" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between border-b pb-4 mb-4 gap-2">
            <div className="flex items-center gap-2">
              <Button onClick={handleSave} disabled={saving} size="sm" className="h-8">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </Button>
              <Button variant="outline" onClick={copyLetter} size="sm" className="h-8">
                <Clipboard className="h-4 w-4" />
                Copy
              </Button>
              <Button variant="outline" onClick={downloadPdf} size="sm" className="h-8">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
            
            {/* Autosave status indicator */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
              <span className={`h-2 w-2 rounded-full ${
                saveStatus === 'Saving...' ? 'bg-amber-400 animate-pulse' :
                saveStatus === 'Unsaved changes' ? 'bg-red-400' :
                'bg-emerald-400'
              }`} />
              {saveStatus === 'Saving...' ? 'Saving...' :
               saveStatus === 'Unsaved changes' ? 'Unsaved changes' :
               'Saved just now'}
            </div>
          </div>

          <Tabs defaultValue="edit" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit">
              <div className="bg-slate-100 dark:bg-slate-900/50 p-4 md:p-8 rounded-lg border border-black/5 dark:border-white/5 flex justify-center min-h-[650px] overflow-x-auto">
                <div 
                  className={cn(
                    "w-full max-w-[800px] min-h-[960px] bg-white text-black p-8 md:p-16 shadow-md border border-black/5 flex flex-col font-sans transition-all duration-300",
                    templateStyles[selectedTemplate.id]
                  )}
                  style={{
                    backgroundColor: "#ffffff",
                    fontFamily: selectedTemplate.id === 'executive' ? 'Georgia, serif' : selectedTemplate.id === 'creative' ? 'Courier, monospace' : 'Arial, sans-serif'
                  }}
                >
                  {selectedTemplate.id === "executive" && (
                    <div className="text-center mb-6 border-b pb-4 border-teal-600/20 text-black">
                      <h2 className="text-xl font-bold uppercase tracking-wider text-teal-800">Cover Letter</h2>
                      <p className="text-[10px] text-muted-foreground">Executive Format</p>
                    </div>
                  )}
                  <Textarea
                    className="w-full flex-1 resize-none bg-transparent border-0 focus-visible:ring-0 p-0 text-sm leading-7 text-black placeholder:text-slate-400 focus:outline-none"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    style={{
                      fontFamily: "inherit",
                      lineHeight: "inherit"
                    }}
                  />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="preview">
              <div className="bg-slate-100 dark:bg-slate-900/50 p-4 md:p-8 rounded-lg border border-black/5 dark:border-white/5 flex justify-center min-h-[650px] overflow-x-auto">
                <div 
                  id="cover-letter-paper"
                  className={cn(
                    "w-full max-w-[800px] min-h-[960px] whitespace-pre-wrap bg-white text-black p-8 md:p-16 text-sm leading-7 shadow-md border border-black/5 transition-all duration-300",
                    templateStyles[selectedTemplate.id]
                  )}
                  style={{
                    color: "#000000",
                    backgroundColor: "#ffffff",
                    fontFamily: selectedTemplate.id === 'executive' ? 'Georgia, serif' : selectedTemplate.id === 'creative' ? 'Courier, monospace' : 'Arial, sans-serif'
                  }}
                >
                  {selectedTemplate.id === "executive" && (
                    <div className="text-center mb-6 border-b pb-4 border-teal-600/20 text-black">
                      <h2 className="text-xl font-bold uppercase tracking-wider text-teal-800">Cover Letter</h2>
                      <p className="text-[10px] text-muted-foreground">Executive Format</p>
                    </div>
                  )}
                  {content}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t pt-4">
            <span className="font-medium">Selected Design: {selectedTemplate.name}</span>
            <span className="font-semibold">{wordCount} words</span>
          </div>
        </Card>
      </div>

      {/* Hidden off-screen preview container for PDF generation */}
      <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
        <div
          id="cover-letter-paper-pdf"
          className={`w-[720px] min-h-[960px] whitespace-pre-wrap bg-white p-12 text-sm leading-7 text-black shadow-none border-0 ${templateStyles[selectedTemplate.id]}`}
          style={{ fontFamily: selectedTemplate.id === 'executive' ? 'Georgia, serif' : selectedTemplate.id === 'creative' ? 'Courier, monospace' : 'Arial, sans-serif' }}
        >
          {selectedTemplate.id === "executive" && (
            <div className="text-center mb-8 border-b pb-4 border-teal-600/20 text-black">
              <h2 className="text-2xl font-bold uppercase tracking-wider text-teal-800">Cover Letter</h2>
              <p className="text-[10px] text-muted-foreground">Executive Format</p>
            </div>
          )}
          {content}
        </div>
      </div>

      {/* Change Resume Source Dialog */}
      <Dialog open={isSourceDialogOpen} onOpenChange={setIsSourceDialogOpen}>
        <DialogContent className="sm:max-w-[550px] border border-black/10 dark:border-white/10 bg-white dark:bg-[#121212]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              Configure Resume Source
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Choose the source resume to align and generate your cover letter.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Select Source Type</Label>
              <Select
                value={tempSource}
                onValueChange={(val) => {
                  setTempSource(val);
                  if (val === "profile") {
                    setTempCustomText(activeResume?.content || "");
                  }
                }}
              >
                <SelectTrigger className="bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10">
                  <SelectValue placeholder="Select resume source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="profile">
                    Default Saved Resume ({activeResume ? "Available" : "Not Found"})
                  </SelectItem>
                  <SelectItem value="custom">
                    Custom Paste / Edit Resume Text
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {tempSource === "custom" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="customResume" className="text-xs font-semibold">Custom Resume Text</Label>
                  <span className="text-[10px] text-muted-foreground">Markdown supported</span>
                </div>
                <Textarea
                  id="customResume"
                  className="min-h-[220px] bg-slate-50 dark:bg-black/40 border-black/10 dark:border-white/10 text-xs leading-5"
                  placeholder="Paste your professional experience, skills, and summary here..."
                  value={tempCustomText}
                  onChange={(e) => setTempCustomText(e.target.value)}
                />
              </div>
            )}

            {tempSource === "profile" && (
              <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 text-xs space-y-1">
                <span className="font-semibold block text-blue-600 dark:text-blue-400">Profile Resume Preview:</span>
                {activeResume ? (
                  <p className="text-muted-foreground line-clamp-4 leading-relaxed font-mono text-[10px]">
                    {activeResume.content}
                  </p>
                ) : (
                  <p className="text-amber-600 dark:text-amber-400 font-medium">
                    No profile resume was found in your account. You can create one in the Resume Builder or paste your details using "Custom Source".
                  </p>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSourceDialogOpen(false)}
              className="border-black/10 dark:border-white/10"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (tempSource === "custom" && tempCustomText.trim().length < 50) {
                  toast.error("Please enter a custom resume of at least 50 characters.");
                  return;
                }
                setResumeSource(tempSource);
                setCustomResumeText(tempCustomText);
                setIsSourceDialogOpen(false);
                toast.success("Resume source updated successfully!");
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold"
            >
              Save Source
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
