"use client";

import { ZoomIn, ZoomOut, Maximize, CheckCircle2, Sparkles } from "lucide-react";
import TemplateRenderer from "./template-renderer";

export default function StudioPreview({ formValues, userProfile }) {
  // A simple A4 container styling matching the screenshot (white page, blue accents)
  return (
    <div className="flex flex-col h-full bg-muted/30">
      {/* Header bar for preview */}
      <div className="flex justify-between items-center p-3 border-b bg-background">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/10 p-1.5 rounded-md text-blue-400 border border-blue-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Live resume preview</h3>
            <p className="text-[10px] text-muted-foreground">Modern Professional • A4 document</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 px-3 py-1 bg-muted rounded-full border">
            <ZoomOut className="w-3 h-3 text-muted-foreground cursor-pointer hover:text-foreground" />
            <span className="text-xs text-muted-foreground w-10 text-center">124%</span>
            <ZoomIn className="w-3 h-3 text-muted-foreground cursor-pointer hover:text-foreground" />
            <div className="w-[1px] h-3 bg-border mx-1" />
            <Maximize className="w-3 h-3 text-muted-foreground cursor-pointer hover:text-foreground" />
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> ATS ready
          </div>
        </div>
      </div>

      {/* The actual A4 document scroll area */}
      <div className="flex-1 overflow-auto flex justify-center p-8">
        <TemplateRenderer templateId={formValues.templateId || "modern-professional"} formValues={formValues} userProfile={userProfile} />
      </div>
      
      {/* Footer bar */}
      <div className="p-3 bg-background border-t flex justify-between items-center text-xs">
        <div className="text-yellow-600 dark:text-yellow-500 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Tip: Keep your resume between 400 and 700 words.
        </div>
        <div className="flex gap-4 text-muted-foreground font-medium">
          <span className="hover:text-foreground cursor-pointer">Markdown</span>
          <span className="hover:text-foreground cursor-pointer">PDF</span>
          <span className="hover:text-foreground cursor-pointer">Both</span>
          <span className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer">AI Insights &gt;</span>
        </div>
      </div>
    </div>
  );
}
