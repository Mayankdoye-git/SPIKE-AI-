import { useMemo } from "react";

export function useResumeMetrics(formValues) {
  return useMemo(() => {
    // 1. Word Count Calculation
    let text = "";
    if (formValues.summary) text += formValues.summary + " ";
    if (formValues.experiences) {
      formValues.experiences.forEach(e => {
        text += (e.role || "") + " " + (e.description || "") + " " + (e.responsibilities?.join(" ") || "") + " ";
      });
    }
    if (formValues.projects) {
      formValues.projects.forEach(p => {
        text += (p.name || "") + " " + (p.description || "") + " " + (p.features?.join(" ") || "") + " ";
      });
    }
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;

    // 2. Completion Percentage Calculation
    let filled = 0;
    const totalFields = 6;
    
    if (formValues.targetRole && formValues.targetRole.length > 0) filled++;
    if (formValues.summary && formValues.summary.length > 20) filled++; // Summary needs some substance
    if (formValues.experiences?.length > 0 && formValues.experiences[0]?.role) filled++;
    if (formValues.coreSkills?.length > 0) filled++;
    if (formValues.educations?.length > 0 && formValues.educations[0]?.degree) filled++;
    if (formValues.projects?.length > 0 && formValues.projects[0]?.name) filled++;
    
    const completion = Math.round((filled / totalFields) * 100);

    // 3. Dynamic ATS Score Calculation
    let atsScore = 0;
    
    if (wordCount > 100) atsScore += 20; // Baseline content
    if (wordCount > 300) atsScore += 20; // Good length
    
    if (formValues.summary && formValues.summary.length > 50) atsScore += 10;
    if (formValues.experiences?.length > 0) atsScore += 20;
    if (formValues.coreSkills?.length >= 5) atsScore += 15;
    if (formValues.educations?.length > 0) atsScore += 15;

    // Penalty for empty/too short
    if (wordCount < 50) atsScore = Math.min(atsScore, 10);
    
    return {
      wordCount,
      completion,
      atsScore: Math.min(atsScore, 100) // Max 100
    };
  }, [formValues]);
}
