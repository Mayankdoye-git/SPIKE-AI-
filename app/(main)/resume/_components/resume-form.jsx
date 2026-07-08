"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Sparkles, Loader2 } from "lucide-react";
import { useFieldArray } from "react-hook-form";
import { useState } from "react";
import { generateSummaryAI, improveExperienceAI } from "@/actions/resume";

export default function ResumeForm({ form, section, userProfile }) {
  const { register, control, setValue, getValues, watch } = form;
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingIndex, setGeneratingIndex] = useState(null);

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    try {
      const targetRole = getValues("targetRole") || userProfile?.industry || "Professional";
      const industry = userProfile?.industry || "General";
      const skills = getValues("coreSkills")?.join(", ") || "Various skills";
      
      const summary = await generateSummaryAI(targetRole, industry, skills);
      setValue("summary", summary, { shouldValidate: true, shouldDirty: true });
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImproveExperience = async (index) => {
    setGeneratingIndex(index);
    try {
      const currentText = getValues(`experiences.${index}.description`);
      if (!currentText) return;
      const targetRole = getValues("targetRole") || userProfile?.industry || "Professional";
      
      const improved = await improveExperienceAI(currentText, targetRole);
      setValue(`experiences.${index}.description`, improved, { shouldValidate: true, shouldDirty: true });
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingIndex(null);
    }
  };

  if (section === "targetRole") {
    return (
      <Input
        {...register("targetRole")}
        placeholder="Senior Software Engineer"
        className="bg-background border h-11"
      />
    );
  }

  if (section === "summary") {
    return (
      <div className="space-y-3 relative">
        <Textarea
          {...register("summary")}
          placeholder="A brief summary of your professional background..."
          className="bg-background border min-h-[120px]"
        />
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          className="w-full text-blue-500 border-blue-200 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:border-blue-900"
          onClick={handleGenerateSummary}
          disabled={isGenerating}
        >
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          {isGenerating ? "Generating..." : "Generate with AI"}
        </Button>
      </div>
    );
  }

  if (section === "experiences") {
    const { fields, append, remove } = useFieldArray({ control, name: "experiences" });
    return (
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 bg-muted/50 rounded-lg border space-y-3 relative group">
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Input {...register(`experiences.${index}.role`)} placeholder="Job Title" className="bg-background border h-9" />
            <Input {...register(`experiences.${index}.company`)} placeholder="Company" className="bg-background border h-9" />
            <Input {...register(`experiences.${index}.duration`)} placeholder="Jan 2022 - Present" className="bg-background border h-9" />
            <div className="relative">
              <Textarea {...register(`experiences.${index}.description`)} placeholder="Responsibilities..." className="bg-background border min-h-[80px]" />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute bottom-2 right-2 h-7 text-xs text-blue-500 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 px-2"
                onClick={() => handleImproveExperience(index)}
                disabled={generatingIndex === index || !watch(`experiences.${index}.description`)}
              >
                {generatingIndex === index ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                Improve
              </Button>
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ role: "", company: "", duration: "", description: "" })} className="w-full border-dashed text-muted-foreground hover:text-foreground">
          <Plus className="h-4 w-4 mr-2" /> Add Experience
        </Button>
      </div>
    );
  }

  if (section === "projects") {
    const { fields, append, remove } = useFieldArray({ control, name: "projects" });
    return (
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 bg-muted/50 rounded-lg border space-y-3 relative group">
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Input {...register(`projects.${index}.name`)} placeholder="Project Name" className="bg-background border h-9" />
            <Textarea {...register(`projects.${index}.description`)} placeholder="Project description..." className="bg-background border min-h-[80px]" />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", description: "" })} className="w-full border-dashed text-muted-foreground hover:text-foreground">
          <Plus className="h-4 w-4 mr-2" /> Add Project
        </Button>
      </div>
    );
  }

  if (section === "educations") {
    const { fields, append, remove } = useFieldArray({ control, name: "educations" });
    return (
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 bg-muted/50 rounded-lg border space-y-3 relative group">
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Input {...register(`educations.${index}.degree`)} placeholder="Degree" className="bg-background border h-9" />
            <Input {...register(`educations.${index}.institution`)} placeholder="Institution" className="bg-background border h-9" />
            <Input {...register(`educations.${index}.passingYear`)} placeholder="Year" className="bg-background border h-9" />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ degree: "", institution: "", passingYear: "" })} className="w-full border-dashed text-muted-foreground hover:text-foreground">
          <Plus className="h-4 w-4 mr-2" /> Add Education
        </Button>
      </div>
    );
  }

  if (section === "certifications") {
    const { fields, append, remove } = useFieldArray({ control, name: "certifications" });
    return (
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 bg-muted/50 rounded-lg border space-y-3 relative group">
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Input {...register(`certifications.${index}.name`)} placeholder="Certification Name" className="bg-background border h-9" />
            <Input {...register(`certifications.${index}.issuer`)} placeholder="Issuer" className="bg-background border h-9" />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", issuer: "" })} className="w-full border-dashed text-muted-foreground hover:text-foreground">
          <Plus className="h-4 w-4 mr-2" /> Add Certification
        </Button>
      </div>
    );
  }

  if (section === "skills") {
    return (
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground mb-2">Enter skills separated by commas</p>
        <Textarea
          placeholder="React, Next.js, TypeScript, Node.js..."
          className="bg-background border min-h-[80px]"
          {...register("coreSkills", {
            setValueAs: (v) => v ? v.split(",").map(s => s.trim()) : []
          })}
          defaultValue={(form.getValues("coreSkills") || []).join(", ")}
        />
      </div>
    );
  }

  return null;
}
