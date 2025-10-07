"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatsCards } from "@/components/stats-cards"
import { QuickFilters } from "@/components/quick-filters"
import { CareerChart } from "@/components/career-chart"
import { StudentsTable } from "@/components/students-table"
import { DepartmentChart } from "@/components/department-chart"
import { ActivityChart } from "@/components/activity-chart"
import { useFilters } from "@/hooks/use-filters"
import { useState, useEffect } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

interface DashboardContentProps {
  viewType?: "career" | "activities"
}

export function DashboardContent({ viewType = "career" }: DashboardContentProps) {
  const { filters, updateFilter, clearFilters, getQueryParams, hasActiveFilters } = useFilters()
  const [activityType, setActivityType] = useState<"curricular" | "extracurricular" | "both">("both")

  const handleFiltersChange = (newFilters: any) => {
    Object.entries(newFilters).forEach(([key, value]) => {
      updateFilter(key as any, value)
    })
  }

  const handleSearchChange = (search: string) => {
    updateFilter("search", search)
  }

  const handleActivityTypeChange = (type: "curricular" | "extracurricular" | "both") => {
    setActivityType(type)
    updateFilter("activityType", type)
  }

  // Reset activity type when view type changes
  useEffect(() => {
    setActivityType("both")
    updateFilter("activityType", "both")
  }, [viewType])

  return (
    <div className="space-y-6">
      {/* Stats Overview - updates with filters */}
      <StatsCards filters={filters} viewType={viewType} />

      {/* Quick Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          {viewType === "career" ? (
            <QuickFilters onFiltersChange={handleFiltersChange} />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col space-y-2">
                <h3 className="text-sm font-medium">Activity Type</h3>
                <div className="flex space-x-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="curricular" 
                      checked={activityType === "curricular" || activityType === "both"} 
                      onCheckedChange={(checked) => {
                        if (checked) {
                          if (activityType === "extracurricular") {
                            handleActivityTypeChange("both")
                          } else {
                            handleActivityTypeChange("curricular")
                          }
                        } else {
                          if (activityType === "both") {
                            handleActivityTypeChange("extracurricular")
                          }
                        }
                      }}
                    />
                    <Label htmlFor="curricular">Curricular</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="extracurricular" 
                      checked={activityType === "extracurricular" || activityType === "both"} 
                      onCheckedChange={(checked) => {
                        if (checked) {
                          if (activityType === "curricular") {
                            handleActivityTypeChange("both")
                          } else {
                            handleActivityTypeChange("extracurricular")
                          }
                        } else {
                          if (activityType === "both") {
                            handleActivityTypeChange("curricular")
                          }
                        }
                      }}
                    />
                    <Label htmlFor="extracurricular">Extracurricular</Label>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <QuickFilters onFiltersChange={handleFiltersChange} hideCareerFilters={true} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chart - Career or Activity based on viewType */}
      <div className="grid grid-cols-1 gap-6">
        {viewType === "career" ? (
          <CareerChart filters={filters} />
        ) : (
          <ActivityChart filters={{...filters, activityType}} />
        )}
      </div>

      {/* Students Table */}
      <StudentsTable filters={filters} viewType={viewType} />
    </div>
  )
}
