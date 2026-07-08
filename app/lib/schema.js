import {z} from 'zod';

export const onboardingSchema = z.object({
  industry: z.string({
    required_error: "Industry is required",
  }),
  subIndustry: z.string({
    required_error: "Specialization is required",
  }),
  targetRole: z.string({
    required_error: "Target Role is required",
  }),
  customTargetRole: z.string().optional(),
  experienceLevel: z.string({
    required_error: "Experience Level is required",
  }),
  bio: z.string().max(500, "Bio must be at most 500 characters").optional(),
  skills: z.string().transform((val) =>
    val
      ? val
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean)
      : []
  ),
}).refine(
  (data) => {
    if (data.targetRole === "Other" && (!data.customTargetRole || !data.customTargetRole.trim())) {
      return false;
    }
    return true;
  },
  {
    message: "Please specify your target role",
    path: ["customTargetRole"],
  }
);