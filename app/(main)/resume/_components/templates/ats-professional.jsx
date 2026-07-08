import { Sparkles } from "lucide-react";

export default function AtsProfessional({ formValues, userProfile }) {
  // A clean, strictly serif, no-styling minimalist template perfect for ATS bots
  return (
    <div className="bg-white text-black w-full max-w-[800px] min-h-[1130px] p-12 shrink-0 border border-gray-200" style={{ fontFamily: "Times New Roman, serif" }}>
      
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold uppercase mb-1">
          {formValues.title === "Untitled Resume" 
            ? (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name") 
            : (formValues.title || (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name"))}
        </h1>
        <p className="text-sm">
          {userProfile?.location || "New York, NY"} • {userProfile?.phone || "+1 555 012 3456"} • {userProfile?.email || "name@email.com"}
        </p>
      </div>

      {/* Professional Summary */}
      {formValues.summary ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Professional Summary</h2>
          <p className="text-[14px] leading-relaxed">{formValues.summary}</p>
        </div>
      ) : (
        <div className="mb-4">
           <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Professional Summary</h2>
           <p className="text-[14px] italic text-gray-500">Add summary here...</p>
        </div>
      )}

      {/* Skills */}
      {formValues.coreSkills && formValues.coreSkills.length > 0 ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Core Competencies</h2>
          <p className="text-[14px]">
            {formValues.coreSkills.join(", ")}
          </p>
        </div>
      ) : null}

      {/* Work Experience */}
      {formValues.experiences && formValues.experiences.length > 0 ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Professional Experience</h2>
          <div className="space-y-4">
            {formValues.experiences.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-[14px] font-bold">{exp.role}</h3>
                  <span className="text-[14px]">{exp.duration}</span>
                </div>
                <div className="italic text-[14px] mb-2">{exp.company}</div>
                <p className="text-[14px] leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
         <div className="mb-4">
           <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Professional Experience</h2>
           <p className="text-[14px] italic text-gray-500">Add experience here...</p>
        </div>
      )}

      {/* Projects */}
      {formValues.projects && formValues.projects.length > 0 ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Projects</h2>
          <div className="space-y-4">
            {formValues.projects.map((proj, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-[14px] font-bold">{proj.name}</h3>
                </div>
                <p className="text-[14px] leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Education */}
      {formValues.educations && formValues.educations.length > 0 ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Education</h2>
          <div className="space-y-2">
            {formValues.educations.map((edu, i) => (
              <div key={i} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-[14px]">{edu.degree}</span>
                  {edu.institution ? `, ${edu.institution}` : ''}
                </div>
                <span className="text-[14px]">{edu.passingYear}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Certifications */}
      {formValues.certifications && formValues.certifications.length > 0 ? (
        <div className="mb-4">
          <h2 className="text-[14px] font-bold uppercase border-b border-black mb-2 pb-1">Certifications</h2>
          <div className="space-y-2">
            {formValues.certifications.map((cert, i) => (
              <div key={i} className="text-[14px]">
                <span className="font-bold">{cert.name}</span>
                {cert.issuer ? ` - ${cert.issuer}` : ''}
              </div>
            ))}
          </div>
        </div>
      ) : null}

    </div>
  );
}
