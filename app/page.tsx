"use client"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardContent } from "@/components/dashboard-content"
import { useFilters } from "@/hooks/use-filters"

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"career" | "activities">("career")
  const { updateFilter, filters, clearFilters } = useFilters()    

  const handleSearchChange = (search: string) => {
    updateFilter("search", search)
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as "career" | "activities")
    // No need to reset filters when switching tabs
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        onSearchChange={handleSearchChange} 
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      <div className="flex">
        <DashboardSidebar activeTab={activeTab} />
        <main className="flex-1 p-6">
          {activeTab === "career" ? (
            <DashboardContent />
          ) : (
            <DashboardContent viewType="activities" />
          )}
        </main>
      </div>
    </div>
  )
}
