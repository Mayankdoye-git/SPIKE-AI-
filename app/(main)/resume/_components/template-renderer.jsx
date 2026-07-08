import ModernProfessional from "./templates/modern-professional";
import AtsProfessional from "./templates/ats-professional";

export default function TemplateRenderer({ templateId, formValues, userProfile }) {
  const templates = {
    "modern-professional": ModernProfessional,
    "ats-professional": AtsProfessional,
    // We will add Executive, Creative, Photo Resume here
  };

  const TemplateComponent = templates[templateId] || ModernProfessional;

  return <TemplateComponent formValues={formValues} userProfile={userProfile} />;
}
