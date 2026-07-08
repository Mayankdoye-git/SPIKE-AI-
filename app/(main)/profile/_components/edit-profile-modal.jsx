"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { industries } from "@/data/industries";
import { getTargetRolesForSpecialization } from "@/data/target-roles";
import { updateUser } from "@/actions/user";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const EditProfileModal = ({ isOpen, onClose, user }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Helper to split user.industry (e.g. "tech-software-development" -> parent: "tech", sub: "Software Development")
  const parseIndustryId = (fullId) => {
    if (!fullId) return { parentId: "", subName: "" };
    for (const ind of industries) {
      if (fullId.startsWith(ind.id + "-")) {
        const subSlug = fullId.substring(ind.id.length + 1);
        const matchedSub = ind.subIndustries.find(
          (sub) => sub.toLowerCase().replace(/ /g, "-") === subSlug
        );
        return { 
          parentId: ind.id, 
          subName: matchedSub || subSlug.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()) 
        };
      }
    }
    const parts = fullId.split("-");
    return { parentId: parts[0] || "", subName: parts.slice(1).join(" ") || "" };
  };

  const initialParsed = parseIndustryId(user?.industry);

  // Form states
  const [selectedIndustryId, setSelectedIndustryId] = useState(initialParsed.parentId);
  const [selectedSubIndustry, setSelectedSubIndustry] = useState(initialParsed.subName);
  const [targetRole, setTargetRole] = useState(user?.targetRole || "");
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || "Fresher");
  const [bio, setBio] = useState(user?.bio || "");
  const [skillsString, setSkillsString] = useState(user?.skills ? user.skills.join(", ") : "");
  
  const [customRoleInput, setCustomRoleInput] = useState("");
  const [isCustomRole, setIsCustomRole] = useState(false);

  // Update specialization list when industry changes
  const activeIndustry = industries.find((i) => i.id === selectedIndustryId);
  const subIndustriesList = activeIndustry ? activeIndustry.subIndustries : [];

  // Update target role list options dynamically
  const targetRolesList = selectedSubIndustry ? getTargetRolesForSpecialization(selectedSubIndustry) : [];

  // Determine if targetRole is custom on mount
  useEffect(() => {
    if (user?.targetRole) {
      const isPredefined = targetRolesList.includes(user.targetRole);
      if (!isPredefined && user.targetRole !== "Other" && user.targetRole !== "") {
        setIsCustomRole(true);
        setCustomRoleInput(user.targetRole);
        setTargetRole("Other");
      } else {
        setIsCustomRole(user.targetRole === "Other");
      }
    }
  }, [user, targetRolesList]);

  const handleSave = async (e) => {
    e.preventDefault();
    const finalRole = isCustomRole ? customRoleInput : targetRole;
    if (!selectedIndustryId || !selectedSubIndustry || !finalRole || !experienceLevel) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const formattedIndustry = `${selectedIndustryId}-${selectedSubIndustry
        .toLowerCase()
        .replace(/ /g, "-")}`;

      const skillsArray = skillsString
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await updateUser({
        industry: formattedIndustry,
        experienceLevel,
        targetRole: finalRole,
        skills: skillsArray,
        bio
      });

      if (response.success) {
        toast.success("Career profile updated successfully!");
        onClose();
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update profile details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Edit Career Configuration</DialogTitle>
          <DialogDescription>
            Update your target role, specialization, and experience details to retune your AI insights.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4 pt-2">
          
          {/* Industry */}
          <div className="space-y-1">
            <Label htmlFor="industry">Industry</Label>
            <Select 
              value={selectedIndustryId} 
              onValueChange={(val) => {
                setSelectedIndustryId(val);
                setSelectedSubIndustry("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Industry" />
              </SelectTrigger>
              <SelectContent>
                {industries.map((ind) => (
                  <SelectItem key={ind.id} value={ind.id}>
                    {ind.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Specialization */}
          <div className="space-y-1">
            <Label htmlFor="specialization">Specialization</Label>
            <Select 
              value={selectedSubIndustry} 
              onValueChange={(val) => {
                setSelectedSubIndustry(val);
                setTargetRole("");
              }}
              disabled={!selectedIndustryId}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedIndustryId ? "Select Specialization" : "Select Industry first"} />
              </SelectTrigger>
              <SelectContent>
                {subIndustriesList.map((sub, idx) => (
                  <SelectItem key={idx} value={sub}>
                    {sub}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Target Role */}
          <div className="space-y-1">
            <Label htmlFor="targetRole">Target Role</Label>
            <Select 
              value={targetRole} 
              onValueChange={(val) => {
                setTargetRole(val);
                setIsCustomRole(val === "Other");
              }}
              disabled={!selectedSubIndustry}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedSubIndustry ? "Select Target Role" : "Select Specialization first"} />
              </SelectTrigger>
              <SelectContent>
                {targetRolesList.map((role, idx) => (
                  <SelectItem key={idx} value={role}>
                    {role}
                  </SelectItem>
                ))}
                <SelectItem value="Other">Other / Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Target Role input if Other */}
          {isCustomRole && (
            <div className="space-y-1">
              <Label htmlFor="customTargetRole">Specify Custom Target Role</Label>
              <Input
                id="customTargetRole"
                placeholder="Enter custom role (e.g. MLOps Engineer)"
                value={customRoleInput}
                onChange={(e) => setCustomRoleInput(e.target.value)}
                required
              />
            </div>
          )}

          {/* Experience Level */}
          <div className="space-y-1">
            <Label htmlFor="experienceLevel">Experience Level</Label>
            <Select value={experienceLevel} onValueChange={setExperienceLevel}>
              <SelectTrigger>
                <SelectValue placeholder="Select Experience Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Student / Fresher">Student / Fresher</SelectItem>
                <SelectItem value="Junior (0-2 years)">Junior (0-2 years)</SelectItem>
                <SelectItem value="Mid (2-5 years)">Mid (2-5 years)</SelectItem>
                <SelectItem value="Senior (5+ years)">Senior (5+ years)</SelectItem>
                <SelectItem value="Lead / Architect">Lead / Architect</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Skills */}
          <div className="space-y-1">
            <Label htmlFor="skills">Skills (Comma-separated)</Label>
            <Input
              id="skills"
              placeholder="Python, PyTorch, SQL, REST APIs"
              value={skillsString}
              onChange={(e) => setSkillsString(e.target.value)}
            />
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <Label htmlFor="bio">Professional Bio</Label>
            <Textarea
              id="bio"
              rows={3}
              placeholder="Tell us about your background, goals, and experience..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <DialogFooter className="pt-4 border-t gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="text-white">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileModal;
