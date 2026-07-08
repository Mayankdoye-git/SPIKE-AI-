"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Clipboard, Download, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CoverLetterView({ letter }) {
  const copyLetter = async () => {
    await navigator.clipboard.writeText(letter.content);
    toast.success("Copied to clipboard");
  };

  const downloadLetter = () => {
    const blob = new Blob([letter.content], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${letter.companyName}-${letter.jobTitle}-cover-letter.txt`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Button asChild variant="ghost" className="mb-3 px-0">
            <Link href="/ai-cover-letter">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-4xl font-bold tracking-tight">
            {letter.jobTitle}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {letter.companyName} · Updated{" "}
            {new Date(letter.updatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/ai-cover-letter">
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button variant="outline" onClick={copyLetter}>
            <Clipboard className="h-4 w-4" />
            Copy
          </Button>
          <Button onClick={downloadLetter}>
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Final Draft</CardTitle>
          <CardDescription>
            Saved cover letter for this application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap rounded-md border bg-background p-8 text-sm leading-7 shadow-sm">
            {letter.content}
          </div>
        </CardContent>
      </Card>

      {letter.jobDescription && (
        <Card>
          <CardHeader>
            <CardTitle>Job Description</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm text-muted-foreground">
              {letter.jobDescription}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
