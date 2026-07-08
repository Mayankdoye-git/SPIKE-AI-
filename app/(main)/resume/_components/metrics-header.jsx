"use client";

import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Download, Save, ScanSearch, CheckCircle2 } from "lucide-react";
import PDFExportButton from "./pdf-export-button";

export default function MetricsHeader({ formValues, isSaving, metrics, userProfile }) {
  const { wordCount, completion, atsScore } = metrics || { wordCount: 0, completion: 0, atsScore: 0 };

  return (
    <div className="flex flex-col gap-4 border-b pb-4 mb-4 text-foreground">
      {/* Top Metrics Row */}
      <div className="grid grid-cols-5 gap-4">
        <div>
          <p className="text-xs text-muted-foreground font-semibold mb-1">WORD COUNT</p>
          <p className="text-xl font-bold">{wordCount}</p>
        </div>
        
        <div>
          <p className="text-xs text-muted-foreground font-semibold mb-1">COMPLETION</p>
          <div className="flex items-center gap-2">
            <Progress value={completion} className="h-2 w-full bg-muted" indicatorColor="bg-emerald-500" />
            <span className="text-sm font-bold">{completion}%</span>
          </div>
        </div>

        <div>
          <p className="text-xs text-muted-foreground font-semibold mb-1">ATS SCORE</p>
          <p className="text-xl font-bold">{atsScore || 0}</p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground font-semibold mb-1">TEMPLATE</p>
          <p className="text-sm font-bold truncate">Modern Professional</p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground font-semibold mb-1">STATUS</p>
          <p className="text-sm font-bold text-emerald-500 flex items-center">
            {isSaving ? "Saving..." : "Saved"}
          </p>
        </div>
      </div>

      {/* Title & Actions Row */}
      <div className="flex justify-between items-center mt-2">
        <div>
          <p className="text-xs text-indigo-400 font-semibold uppercase flex items-center gap-2">
            <ScanSearch className="h-3 w-3" /> SPIKE AI - RESUME STUDIO
          </p>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{formValues.title || "Untitled Resume"}</h1>
            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs px-2 py-1 rounded-full border border-emerald-500/20">Saved</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">AI-Powered Resume Intelligence</p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" className="bg-transparent text-foreground">
            <ScanSearch className="h-4 w-4 mr-2" />
            Analyze ATS
          </Button>
          <PDFExportButton formValues={formValues} userProfile={userProfile} />
          <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-sm">
            <Save className="h-4 w-4 mr-2" />
            Save Resume
          </Button>
        </div>
      </div>
    </div>
  );
}
