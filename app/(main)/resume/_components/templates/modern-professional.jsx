import { Sparkles } from "lucide-react";

export default function ModernProfessional({ formValues, userProfile }) {
  return (
    <div className="bg-white text-black w-full max-w-[800px] min-h-[1130px] p-12 shadow-2xl shrink-0 border border-gray-200">
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-[#1a2b4c] mb-2">
          {formValues.title === "Untitled Resume" 
            ? (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name") 
            : (formValues.title || (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name"))}
        </h1>
        <p className="text-xs text-gray-600">
          {formValues.targetRole || userProfile?.industry || "Target Role"} • {userProfile?.email || "name@email.com"} • {userProfile?.phone || "+1 555 012 3456"} • {userProfile?.location || "New York, NY"}
        </p>
        <div className="h-[2px] w-full bg-blue-500 mt-4 opacity-50" />
      </div>

      {/* Professional Summary */}
      {formValues.summary ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Professional Summary</h2>
          <p className="text-[13px] text-gray-700 leading-relaxed">{formValues.summary}</p>
        </div>
      ) : (
        <div className="mb-6 p-4 border border-dashed border-blue-200 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 text-sm font-medium">
          <Sparkles className="w-4 h-4 mr-2" /> AI Suggestion Available for Professional Summary
        </div>
      )}

      {/* Skills */}
      {formValues.coreSkills && formValues.coreSkills.length > 0 ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Skills</h2>
          <p className="text-[13px] text-gray-700">
            {formValues.coreSkills.join(", ")}
          </p>
        </div>
      ) : (
        <div className="mb-6 p-4 border border-dashed border-blue-200 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 text-sm font-medium">
          <Sparkles className="w-4 h-4 mr-2" /> AI Suggestion Available for Skills
        </div>
      )}

      {/* Work Experience */}
      {formValues.experiences && formValues.experiences.length > 0 ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Work Experience</h2>
          <div className="space-y-4">
            {formValues.experiences.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-[14px] font-bold text-[#1a2b4c]">{exp.role}{exp.company ? `, ${exp.company}` : ''}</h3>
                </div>
                <p className="text-[12px] text-gray-500 mb-2">{exp.duration}</p>
                <p className="text-[13px] text-gray-700 leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 border border-dashed border-blue-200 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 text-sm font-medium">
          <Sparkles className="w-4 h-4 mr-2" /> AI Suggestion Available for Work Experience
        </div>
      )}

      {/* Projects */}
      {formValues.projects && formValues.projects.length > 0 ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Projects</h2>
          <div className="space-y-4">
            {formValues.projects.map((proj, i) => (
              <div key={i}>
                <h3 className="text-[14px] font-bold text-[#1a2b4c] mb-1">{proj.name}</h3>
                <p className="text-[13px] text-gray-700 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Education */}
      {formValues.educations && formValues.educations.length > 0 ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Education</h2>
          <div className="space-y-2">
            {formValues.educations.map((edu, i) => (
              <div key={i}>
                <h3 className="text-[13px] text-gray-700">{edu.degree}{edu.institution ? `, ${edu.institution}` : ''} {edu.passingYear ? `(${edu.passingYear})` : ''}</h3>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 border border-dashed border-blue-200 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 text-sm font-medium">
          <Sparkles className="w-4 h-4 mr-2" /> AI Suggestion Available for Education
        </div>
      )}

      {/* Certifications */}
      {formValues.certifications && formValues.certifications.length > 0 ? (
        <div className="mb-6">
          <h2 className="text-[13px] font-bold text-blue-500 tracking-widest uppercase mb-2">Certifications</h2>
          <div className="space-y-2">
            {formValues.certifications.map((cert, i) => (
              <div key={i}>
                <h3 className="text-[13px] text-gray-700">{cert.name}{cert.issuer ? ` - ${cert.issuer}` : ''}</h3>
              </div>
            ))}
          </div>
        </div>
      ) : null}

    </div>
  );
}
