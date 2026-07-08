"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FileText, Briefcase, Code, TerminalSquare, GraduationCap, Award, CheckCircle2, Sparkles, LayoutTemplate, MessageSquare } from "lucide-react";
import ResumeForm from "./resume-form";

export default function StudioSidebar({ form, isDevMode, setIsDevMode, metrics, userProfile }) {
  const { completion } = metrics || { completion: 0 };
  const sections = [
    { id: "targetRole", title: "Target role", icon: TargetIcon },
    { id: "summary", title: "Professional Summary", icon: FileText },
    { id: "experiences", title: "Work Experience", icon: Briefcase },
    { id: "projects", title: "Projects", icon: Code },
    { id: "skills", title: "Skills", icon: TerminalSquare },
    { id: "educations", title: "Education", icon: GraduationCap },
    { id: "certifications", title: "Certifications", icon: Award },
  ];

  return (
    <div className="flex flex-col h-full bg-background border-r w-full">
      <Tabs defaultValue="content" className="w-full h-full flex flex-col">
        <div className="p-4 border-b">
          <TabsList className="w-full bg-muted border">
            <TabsTrigger value="content" className="flex-1 text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
              <FileText className="w-3 h-3 mr-2" /> Content
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex-1 text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
              <LayoutTemplate className="w-3 h-3 mr-2" /> Templates
            </TabsTrigger>
            <TabsTrigger value="ats" className="flex-1 text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
              <CheckCircle2 className="w-3 h-3 mr-2" /> ATS
            </TabsTrigger>
            <TabsTrigger value="coach" className="flex-1 text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
              <MessageSquare className="w-3 h-3 mr-2" /> AI Coach
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="content" className="flex-1 overflow-auto p-4 m-0 data-[state=active]:flex data-[state=active]:flex-col gap-4">
          
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-xl font-bold text-foreground">Build your story</h2>
              <p className="text-xs text-muted-foreground">Resume Content</p>
            </div>
            <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full border ${completion === 100 ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
              <CheckCircle2 className="w-3 h-3" /> {completion}% complete
            </div>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-3">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <AccordionItem key={section.id} value={section.id} className="border bg-card rounded-lg overflow-hidden data-[state=open]:border-blue-500/30 transition-all">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-accent/50">
                    <div className="flex items-center text-sm font-medium text-foreground text-left">
                      <div className="bg-muted p-2 rounded-md mr-3 text-blue-500">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        {section.title}
                        <span className="block text-[10px] text-muted-foreground font-normal mt-0.5">Section has content</span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 pt-2">
                    <ResumeForm form={form} section={section.id} userProfile={userProfile} />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>

          <Button className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-6 shadow-lg shadow-blue-500/20 border border-blue-500/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Sparkles className="w-5 h-5 mr-2" />
            Generate AI Resume
          </Button>

          <div className="mt-8 pt-4 border-t flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Advanced Editor</p>
              <p className="text-sm text-foreground font-medium">Developer Mode</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Live sync</span>
              <Switch checked={isDevMode} onCheckedChange={setIsDevMode} className="data-[state=checked]:bg-blue-600" />
            </div>
          </div>

        </TabsContent>

        <TabsContent value="templates" className="flex-1 p-4 text-foreground overflow-y-auto">
          <div>
            <h2 className="text-xl font-bold mb-4">Choose Template</h2>
            <div className="grid grid-cols-2 gap-4">
              <div 
                className={`cursor-pointer rounded-lg border-2 p-2 ${form.watch("templateId") === "modern-professional" ? "border-blue-500 bg-blue-500/10" : "border-muted hover:border-muted-foreground"}`}
                onClick={() => form.setValue("templateId", "modern-professional", { shouldDirty: true })}
              >
                <div className="aspect-[1/1.4] bg-white rounded shadow-sm mb-2 relative overflow-hidden">
                  <div className="absolute top-2 left-2 right-2 h-2 bg-blue-100 rounded-sm"></div>
                  <div className="absolute top-5 left-2 w-1/3 h-1 bg-gray-200 rounded-sm"></div>
                  <div className="absolute top-8 left-2 right-2 h-1 bg-gray-100 rounded-sm"></div>
                </div>
                <p className="text-xs font-medium text-center">Modern</p>
              </div>
              <div 
                className={`cursor-pointer rounded-lg border-2 p-2 ${form.watch("templateId") === "ats-professional" ? "border-blue-500 bg-blue-500/10" : "border-muted hover:border-muted-foreground"}`}
                onClick={() => form.setValue("templateId", "ats-professional", { shouldDirty: true })}
              >
                <div className="aspect-[1/1.4] bg-white rounded shadow-sm mb-2 relative overflow-hidden">
                  <div className="absolute top-2 left-2 right-2 h-1 bg-gray-800 rounded-sm"></div>
                  <div className="absolute top-4 left-2 right-2 h-0.5 bg-gray-300 rounded-sm"></div>
                  <div className="absolute top-6 left-2 right-2 h-0.5 bg-gray-200 rounded-sm"></div>
                </div>
                <p className="text-xs font-medium text-center">ATS Minimal</p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TargetIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}
