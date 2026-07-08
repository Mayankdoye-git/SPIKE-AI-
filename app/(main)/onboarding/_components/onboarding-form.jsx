"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useFetch from "@/hooks/use-fetch";
import { onboardingSchema } from "@/app/lib/schema";
import { updateUser } from "@/actions/user";
import { getTargetRolesForSpecialization } from "@/data/target-roles";
import { SearchableSelect } from "@/components/searchable-select";

const OnboardingForm = ({ industries }) => {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const {
    loading: updateLoading,
    fn: updateUserFn,
    data: updateResult,
    error: updateError,
  } = useFetch(updateUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(onboardingSchema),
  });

  // Explicitly register custom form fields
  useEffect(() => {
    register("industry");
    register("subIndustry");
    register("targetRole");
    register("experienceLevel");
  }, [register]);

  const onSubmit = async (values) => {
    try {
      console.log("Form values:", values);
      
      // Format the industry string
      const formattedIndustry = `${values.industry}-${values.subIndustry
        .toLowerCase()
        .replace(/ /g, "-")}`;

      const formData = {
        industry: formattedIndustry,
        experienceLevel: values.experienceLevel,
        targetRole: values.targetRole,
        customTargetRole: values.customTargetRole || "",
        skills: values.skills || "",
        bio: values.bio || "",
      };

      console.log("Sending data:", formData);

      await updateUserFn(formData);
    } catch (error) {
      console.error("Onboarding error:", error);
      toast.error("Failed to update profile. Please try again.");
    }
  };

  useEffect(() => {
    if (updateResult?.success && !updateLoading) {
      toast.success("Profile completed successfully!");
      router.push("/dashboard");
      router.refresh();
    }
  }, [updateResult, updateLoading, router]);

  
  useEffect(() => {
    if (updateError && !updateLoading) {
      console.error("Update error:", updateError);
      toast.error(updateError.message || "Failed to update profile");
    }
  }, [updateError, updateLoading]);

  const watchIndustry = watch("industry");
  const watchSubIndustry = watch("subIndustry");
  const watchTargetRole = watch("targetRole");

  // Load target roles options dynamically
  const targetRolesList = watchSubIndustry ? getTargetRolesForSpecialization(watchSubIndustry) : [];
  const targetRolesOptions = [...targetRolesList, "Other"];

  return (
    <div className="flex items-center justify-center bg-background">
      <Card className="w-full max-w-lg mt-10 mx-2">
        <CardHeader>
          <CardTitle className="gradient-title text-4xl">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Select your industry to get personalized career insights and
            recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select
                onValueChange={(value) => {
                  setValue("industry", value);
                  setSelectedIndustry(
                    industries.find((ind) => ind.id === value)
                  );
                  setValue("subIndustry", "");
                }}
              >
                <SelectTrigger id="industry">
                  <SelectValue placeholder="Select an industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Industries</SelectLabel>
                    {industries.map((ind) => (
                      <SelectItem key={ind.id} value={ind.id}>
                        {ind.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.industry && (
                <p className="text-sm text-red-500">
                  {errors.industry.message}
                </p>
              )}
            </div>

            {watchIndustry && selectedIndustry?.subIndustries && (
              <div className="space-y-2">
                <Label htmlFor="subIndustry">Specialization</Label>
                <Select
                  onValueChange={(value) => {
                    setValue("subIndustry", value);
                    setValue("targetRole", "");
                    setValue("customTargetRole", "");
                  }}
                >
                  <SelectTrigger id="subIndustry">
                    <SelectValue placeholder="Select your specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Specializations</SelectLabel>
                      {selectedIndustry.subIndustries.map((sub) => (
                        <SelectItem key={sub} value={sub}>
                          {sub}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.subIndustry && (
                  <p className="text-sm text-red-500">
                    {errors.subIndustry.message}
                  </p>
                )}
              </div>
            )}

            {/* Target Role Selector */}
            <div className="space-y-2">
              <Label htmlFor="targetRole">Target Role</Label>
              <SearchableSelect
                disabled={!watchSubIndustry}
                options={targetRolesOptions}
                value={watchTargetRole}
                onChange={(val) => {
                  setValue("targetRole", val);
                  if (val !== "Other") {
                    setValue("customTargetRole", "");
                  }
                }}
                placeholder={
                  watchSubIndustry
                    ? "Select or search target role"
                    : "Select specialization first"
                }
              />
              <p className="text-sm text-muted-foreground">
                Select the role SPIKE AI should optimize your resume, interview preparation and career insights for.
              </p>
              {errors.targetRole && (
                <p className="text-sm text-red-500">
                  {errors.targetRole.message}
                </p>
              )}
            </div>

            {/* Custom Target Role Input */}
            {watchTargetRole === "Other" && (
              <div className="space-y-2 animate-in fade-in-50 slide-in-from-top-2 duration-200">
                <Label htmlFor="customTargetRole">Custom Target Role</Label>
                <Input
                  id="customTargetRole"
                  placeholder="Enter your custom target role"
                  {...register("customTargetRole")}
                />
                {errors.customTargetRole && (
                  <p className="text-sm text-red-500">
                    {errors.customTargetRole.message}
                  </p>
                )}
              </div>
            )}

            {/* Experience Level */}
            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Select
                onValueChange={(value) => setValue("experienceLevel", value)}
              >
                <SelectTrigger id="experienceLevel">
                  <SelectValue placeholder="Select your experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Experience Levels</SelectLabel>
                    <SelectItem value="Student">Student</SelectItem>
                    <SelectItem value="Fresher">Fresher</SelectItem>
                    <SelectItem value="0–2 Years">0–2 Years</SelectItem>
                    <SelectItem value="2–5 Years">2–5 Years</SelectItem>
                    <SelectItem value="5+ Years">5+ Years</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.experienceLevel && (
                <p className="text-sm text-red-500">
                  {errors.experienceLevel.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Input
                id="skills"
                placeholder="e.g., Python, JavaScript, Project Management"
                {...register("skills")}
              />
              <p className="text-sm text-muted-foreground">
                Separate multiple skills with commas
              </p>
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Professional Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell us about your professional background..."
                className="h-32"
                {...register("bio")}
              />
              {errors.bio && (
                <p className="text-sm text-red-500">{errors.bio.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={updateLoading}>
              {updateLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Complete Profile"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingForm;