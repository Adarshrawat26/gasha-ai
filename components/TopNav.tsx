"use client";

import { useState } from "react";
import Link from "next/link";

const projects = [
  { id: "1", name: "Project Alpha" },
  { id: "2", name: "Project Beta" },
  { id: "3", name: "Project Gamma" },
];

export default function TopNav() {
  const [selectedProject, setSelectedProject] = useState(projects[0].name);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between px-6">
        {/* Left: Logo */}
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-white hover:text-accent transition-colors"
        >
          CTO Assistant
        </Link>

        {/* Center: Project selector */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm text-white hover:bg-surface-elevated transition-colors min-w-[180px] justify-center"
            >
              <span className="truncate">{selectedProject}</span>
              <svg
                className={`h-4 w-4 text-muted transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsDropdownOpen(false)}
                />
                <ul className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-border bg-surface py-1 shadow-lg">
                  {projects.map((project) => (
                    <li key={project.id}>
                      <button
                        onClick={() => {
                          setSelectedProject(project.name);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                          selectedProject === project.name
                            ? "bg-surface-elevated text-accent"
                            : "text-white hover:bg-surface-elevated"
                        }`}
                      >
                        {project.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Right: Save + Avatar */}
        <div className="flex items-center gap-3">
          <button className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-white hover:bg-surface-elevated transition-colors">
            Save
          </button>
          <div className="h-8 w-8 rounded-full bg-surface-elevated border border-border flex items-center justify-center">
            <span className="text-xs text-muted">U</span>
          </div>
        </div>
      </div>
    </header>
  );
}
