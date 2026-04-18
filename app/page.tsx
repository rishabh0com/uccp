"use client";

import React, { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Bot, Loader2 } from "lucide-react";

import Navbar from "./sections/NavAndAuth";
import { HomeSection, FilingWizard } from "./sections/HomeAndFiling";
import {
  VoiceFilingSection,
  TrackingSection,
  ProfileSection,
} from "./sections/VoiceAndTracking";
import {
  StatsSection,
  NewsSection,
  DirectorySection,
} from "./sections/StatsNewsDirectory";

import type { ScreenName } from "./sections/NavAndAuth";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: "" };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">
              {this.state.error}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: "" })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const THEME_VARS = {
  "--background": "0 0% 100%",
  "--foreground": "222 47% 11%",
  "--card": "0 0% 98%",
  "--card-foreground": "222 47% 11%",
  "--primary": "222 47% 11%",
  "--primary-foreground": "210 40% 98%",
  "--secondary": "210 40% 96%",
  "--secondary-foreground": "222 47% 11%",
  "--accent": "210 40% 92%",
  "--accent-foreground": "222 47% 11%",
  "--destructive": "0 84% 60%",
  "--destructive-foreground": "210 40% 98%",
  "--muted": "210 40% 94%",
  "--muted-foreground": "215 16% 47%",
  "--border": "214 32% 91%",
  "--input": "214 32% 85%",
  "--ring": "222 47% 11%",
  "--radius": "0.875rem",
  "--chart-1": "12 76% 61%",
  "--chart-2": "173 58% 39%",
  "--chart-3": "197 37% 24%",
  "--chart-4": "43 74% 66%",
  "--chart-5": "27 87% 67%",
} as React.CSSProperties;

const AGENTS = [
  {
    id: "69e32f9b2d7e7178525c1496",
    name: "Complaint Processing",
    purpose:
      "Orchestrates complaint filing, evidence analysis, report generation, and authority routing",
  },
  {
    id: "69e32f63f1d562d7f5c7dfb4",
    name: "Evidence Analysis",
    purpose: "Analyzes uploaded evidence and classifies complaint",
  },
  {
    id: "69e32f632d7e7178525c148f",
    name: "Report Generation",
    purpose: "Generates formal complaint reports",
  },
  {
    id: "69e32f642d7e7178525c1491",
    name: "Authority Routing",
    purpose: "Routes complaints to appropriate authority",
  },
  {
    id: "69e32f9c7b7a3e70a55b4644",
    name: "Voice Assistance",
    purpose: "Voice-based complaint filing via spoken dialogue",
  },
  {
    id: "69e32f9c7b7a3e70a55b4646",
    name: "Civil News",
    purpose: "Fetches latest civil news from across India",
  },
  {
    id: "69e32f9c15eab13e047dda92",
    name: "Complaint Tracking",
    purpose: "Tracks complaint status and timeline history",
  },
  {
    id: "69e32f9d7b7a3e70a55b4648",
    name: "Authority Lookup",
    purpose: "Searches authority directory with contact details",
  },
];

export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>("home");
  const [showSample, setShowSample] = useState(true);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [newsArticles, setNewsArticles] = useState<any[]>([]);
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await fetch("/api/complaints");
      const data = await res.json();
      if (data?.success && Array.isArray(data?.data)) {
        setComplaints(data.data);
      }
    } catch {}
  };

  const handleComplaintFiled = () => {
    fetchComplaints();
  };

  const handleNavigate = (screen: string) => {
    setCurrentScreen(screen as ScreenName);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return (
          <HomeSection
            onNavigate={handleNavigate}
            newsArticles={newsArticles}
            complaints={complaints}
            showSample={showSample}
          />
        );
      case "file":
        return (
          <FilingWizard
            onNavigate={handleNavigate}
            onComplaintFiled={handleComplaintFiled}
            showSample={showSample}
          />
        );
      case "voice":
        return <VoiceFilingSection onNavigate={handleNavigate} />;
      case "track":
        return (
          <TrackingSection
            onNavigate={handleNavigate}
            showSample={showSample}
          />
        );
      case "stats":
        return (
          <StatsSection
            onNavigate={handleNavigate}
            complaints={complaints}
            showSample={showSample}
          />
        );
      case "news":
        return (
          <NewsSection
            onNavigate={handleNavigate}
            articles={newsArticles}
            setArticles={setNewsArticles}
            showSample={showSample}
          />
        );
      case "directory":
        return (
          <DirectorySection
            onNavigate={handleNavigate}
            showSample={showSample}
          />
        );
      case "profile":
        return (
          <ProfileSection
            complaints={complaints}
            onNavigate={handleNavigate}
            showSample={showSample}
          />
        );
      default:
        return (
          <HomeSection
            onNavigate={handleNavigate}
            newsArticles={newsArticles}
            complaints={complaints}
            showSample={showSample}
          />
        );
    }
  };

  return (
    <ErrorBoundary>
      <div
        style={THEME_VARS}
        className="min-h-screen bg-background text-foreground font-sans"
      >
        <Navbar currentScreen={currentScreen} onNavigate={handleNavigate} />

        <div className="fixed top-20 right-4 z-40 flex items-center gap-2 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-border shadow-sm">
          {/* <Label
            htmlFor="sample-toggle"
            className="text-xs text-muted-foreground cursor-pointer"
          >
            Sample Data
          </Label>
          <Switch
            id="sample-toggle"
            checked={showSample}
            onCheckedChange={setShowSample}
          /> */}
        </div>

        <main className="pb-24">{renderScreen()}</main>

        {/* <div className="fixed bottom-4 left-4 right-4 z-40 max-w-3xl mx-auto">
          <Card className="bg-white/80 backdrop-blur-md border-white/20 shadow-lg">
            <CardContent className="py-3 px-4">
              <div className="flex items-center gap-2 mb-2">
                <Bot className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium">
                  AI Agents Powering UCCP
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AGENTS.map((agent) => (
                  <Badge
                    key={agent.id}
                    variant={activeAgentId === agent.id ? "default" : "outline"}
                    className="text-[10px] cursor-default"
                    title={agent.purpose}
                  >
                    {activeAgentId === agent.id && (
                      <Loader2 className="h-2.5 w-2.5 mr-1 animate-spin" />
                    )}
                    {agent.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div> */}
      </div>
    </ErrorBoundary>
  );
}
