"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { saveResume, generateResume } from "@/actions/resume";
import { toast } from "sonner";
import { Download, Loader2, Wand2 } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function ResumeBuilder({ initialContent }) {
  const [content, setContent] = useState(initialContent || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setIsSaving(true);
        await saveResume(content);
      } catch (err) {
        console.error("Failed to save", err);
      } finally {
        setIsSaving(false);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [content]);

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      const newContent = await generateResume(content, "Rewrite this professionally.");
      setContent(newContent);
      toast.success("Resume updated by AI");
    } catch (err) {
      toast.error("Failed to generate resume");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const element = document.getElementById("resume-preview");
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, width, height);
      pdf.save("resume.pdf");
      toast.success("Downloaded PDF");
    } catch (err) {
      toast.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  // Basic string-to-html markdown parsing for preview
  const renderPreview = (text) => {
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('## ')) return <h2 key={idx} className="text-xl font-bold mt-4 mb-2 border-b">{line.replace('## ', '')}</h2>;
      if (line.startsWith('# ')) return <h1 key={idx} className="text-3xl font-bold mb-4 text-center">{line.replace('# ', '')}</h1>;
      if (line.startsWith('- ')) return <li key={idx} className="ml-6 list-disc">{line.replace('- ', '')}</li>;
      if (line.trim() === '') return <br key={idx} />;
      return <p key={idx} className="mb-1">{line}</p>;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Editor Pane */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center bg-card p-4 rounded border">
          <h1 className="font-bold">Resume Editor</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Wand2 className="h-4 w-4 mr-2" />}
              AI Enhance
            </Button>
            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Download className="h-4 w-4 mr-2" />}
              Export PDF
            </Button>
          </div>
        </div>

        <Textarea 
          className="min-h-[800px] font-mono text-sm"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="# Your Name\n\n## Career Objective..."
        />
        {isSaving && <span className="text-xs text-muted-foreground">Saving...</span>}
      </div>

      {/* Preview Pane */}
      <div className="bg-gray-100 p-8 rounded border overflow-auto min-h-[800px] flex justify-center">
        <div 
          id="resume-preview" 
          className="bg-white p-10 shadow-lg w-full max-w-[800px] min-h-[1056px] text-black"
        >
          {renderPreview(content)}
        </div>
      </div>
    </div>
  );
}
