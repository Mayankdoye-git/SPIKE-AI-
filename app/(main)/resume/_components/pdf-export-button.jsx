"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { ResumePDF } from "./pdf-renderer";

export default function PDFExportButton({ formValues, userProfile }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button variant="outline" className="bg-transparent text-foreground" disabled>
        <Download className="h-4 w-4 mr-2" />
        Loading...
      </Button>
    );
  }

  return (
    <PDFDownloadLink
      document={<ResumePDF formValues={formValues} userProfile={userProfile} />}
      fileName={`${formValues.title || "Resume"}.pdf`}
    >
      {({ blob, url, loading, error }) => (
        <Button variant="outline" className="bg-transparent text-foreground" disabled={loading}>
          <Download className="h-4 w-4 mr-2" />
          {loading ? "Preparing PDF..." : "Download PDF"}
        </Button>
      )}
    </PDFDownloadLink>
  );
}
