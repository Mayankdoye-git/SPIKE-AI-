import { getCoverLetterById } from "@/actions/cover-letter";
import { getUserOnboardingStatus } from "@/actions/user";
import { redirect } from "next/navigation";
import CoverLetterView from "../_components/cover-letter-view";

export default async function CoverLetter({ params }) {
  const { hasCompletedOnboarding } = await getUserOnboardingStatus();

  if (!hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  const { id } = await params;
  const letter = await getCoverLetterById(id);

  return <CoverLetterView letter={letter} />;
}
