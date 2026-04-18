"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Mic,
  FileText,
  Search,
  Home,
  BarChart3,
  Globe,
  BookOpen,
  User,
  Menu,
  X,
  Shield,
  LogIn,
} from "lucide-react";

export type ScreenName =
  | "home"
  | "file"
  | "voice"
  | "track"
  | "stats"
  | "news"
  | "directory"
  | "profile";

interface NavProps {
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
}

export default function Navbar({ currentScreen, onNavigate }: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    label: string;
    screen: ScreenName;
    icon: React.ReactNode;
  }[] = [
    { label: "Home", screen: "home", icon: <Home className="h-4 w-4" /> },
    {
      label: "File Complaint",
      screen: "file",
      icon: <FileText className="h-4 w-4" />,
    },
    { label: "Track", screen: "track", icon: <Search className="h-4 w-4" /> },
    {
      label: "Stats",
      screen: "stats",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    { label: "News", screen: "news", icon: <Globe className="h-4 w-4" /> },
    {
      label: "Directory",
      screen: "directory",
      icon: <BookOpen className="h-4 w-4" />,
    },
    { label: "Profile", screen: "profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/75 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2"
          >
            <Shield className="h-7 w-7 text-primary" />
            <span className="font-semibold text-lg tracking-tight text-foreground">
              UCCP
            </span>
          </button>

          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.screen}
                onClick={() => onNavigate(item.screen)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentScreen === item.screen ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => onNavigate("voice")}
              variant="outline"
              className="gap-1.5"
            >
              <Mic className="h-4 w-4" /> Voice
            </Button>
            <Button
              size="sm"
              onClick={() => onNavigate("file")}
              className="gap-1.5 bg-amber-600 hover:bg-amber-700 text-white"
            >
              <FileText className="h-4 w-4" /> File Complaint
            </Button>
            <Button size="sm" variant="ghost" className="gap-1.5">
              <LogIn className="h-4 w-4" /> Guest
            </Button>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <Button size="sm" variant="ghost" className="gap-1">
              <LogIn className="h-4 w-4" /> Guest
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden pb-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.screen}
                onClick={() => {
                  onNavigate(item.screen);
                  setMobileOpen(false);
                }}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium ${currentScreen === item.screen ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1"
                onClick={() => {
                  onNavigate("voice");
                  setMobileOpen(false);
                }}
              >
                <Mic className="h-4 w-4" /> Voice
              </Button>
              <Button
                size="sm"
                className="flex-1 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => {
                  onNavigate("file");
                  setMobileOpen(false);
                }}
              >
                <FileText className="h-4 w-4" /> File
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
