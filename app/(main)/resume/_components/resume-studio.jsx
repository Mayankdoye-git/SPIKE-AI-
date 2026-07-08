"use client";

import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resumeSchema } from "./resume-schema";
import { saveFullResume } from "@/actions/resume";
import { toast } from "sonner";
import MetricsHeader from "./metrics-header";
import StudioSidebar from "./studio-sidebar";
import StudioPreview from "./studio-preview";
import { useResumeMetrics } from "./use-resume-metrics";

export default function ResumeStudio({ initialResume, userProfile }) {
  const [isDevMode, setIsDevMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      title: initialResume?.title || "Untitled Resume",
      targetRole: initialResume?.targetRole || "",
      summary: initialResume?.summary || "",
      coreSkills: initialResume?.coreSkills || [],
      experiences: initialResume?.experiences || [],
      educations: initialResume?.educations || [],
      projects: initialResume?.projects || [],
      certifications: initialResume?.certifications || [],
    },
  });

  const formValues = form.watch();
  const metrics = useResumeMetrics(formValues);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setIsSaving(true);
        if (initialResume?.id) {
          await saveFullResume(initialResume.id, formValues);
        }
      } catch (error) {
        console.error("Failed to save resume", error);
      } finally {
        setIsSaving(false);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [formValues, initialResume?.id]);

  return (
    <FormProvider {...form}>
      <div className="flex flex-col h-screen max-h-screen bg-background overflow-hidden">
        {/* Top Header */}
        <div className="px-6 pt-6">
          <MetricsHeader 
            formValues={formValues} 
            isSaving={isSaving} 
            metrics={metrics} 
          />
        </div>

        {/* 2-Column Studio */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel */}
          <div className="w-[450px] shrink-0 border-t h-full overflow-hidden">
            <StudioSidebar 
              form={form} 
              isDevMode={isDevMode} 
              setIsDevMode={setIsDevMode} 
              metrics={metrics}
              userProfile={userProfile}
            />
          </div>

          {/* Right Panel */}
          <div className="flex-1 border-l border-t overflow-hidden">
            <StudioPreview formValues={formValues} userProfile={userProfile} />
          </div>
        </div>
      </div>
    </FormProvider>
  );
}
