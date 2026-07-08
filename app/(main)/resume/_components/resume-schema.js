import * as z from "zod";

export const resumeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  summary: z.string().optional(),
  targetRole: z.string().optional(),
  templateId: z.string().optional(),
  profileImageUrl: z.string().optional(),
  coreSkills: z.array(z.string()).optional(),
  technicalSkills: z.array(z.string()).optional(),
  hobbies: z.array(z.string()).optional(),
  personalDetails: z.any().optional(),
  
  experiences: z.array(
    z.object({
      role: z.string().min(1, "Role is required"),
      company: z.string().min(1, "Company is required"),
      duration: z.string().min(1, "Duration is required"),
      description: z.string().optional(),
      responsibilities: z.array(z.string()).optional(),
      order: z.number().optional()
    })
  ).optional(),
  
  educations: z.array(
    z.object({
      degree: z.string().min(1, "Degree is required"),
      institution: z.string().min(1, "Institution is required"),
      score: z.string().optional(),
      passingYear: z.string().optional(),
      order: z.number().optional()
    })
  ).optional(),
  
  projects: z.array(
    z.object({
      name: z.string().min(1, "Project name is required"),
      techStack: z.array(z.string()).optional(),
      description: z.string().min(1, "Description is required"),
      features: z.array(z.string()).optional(),
      role: z.string().optional(),
      order: z.number().optional()
    })
  ).optional(),
  
  certifications: z.array(
    z.object({
      name: z.string().min(1, "Certification name is required"),
      issuer: z.string().min(1, "Issuer is required"),
      year: z.string().optional(),
      order: z.number().optional()
    })
  ).optional()
});
