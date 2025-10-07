"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Briefcase, GraduationCap, Rocket, BookOpen, Award } from "lucide-react"
import type { FilterState } from "@/hooks/use-filters"

interface StatsCardsProps {
  filters?: FilterState
  viewType?: "career" | "activities"
}

export function StatsCards({ filters, viewType = "career" }: StatsCardsProps) {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<{
    total: number
    placed: number
    higherStudies: number
    startups: number
  }>({
    total: 0,
    placed: 0,
    higherStudies: 0,
    startups: 0
  })
  
  const [activityStats, setActivityStats] = useState<{
    total: number
    curricular: number
    extracurricular: number
  }>({
    total: 0,
    curricular: 0,
    extracurricular: 0
  })

  const fetchStats = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      // Add filters to API call
      if (filters?.passingYear && filters.passingYear !== "all") {
        params.set("passing_year", filters.passingYear)
      }
      if (filters?.department && filters.department !== "all") {
        params.set("department", filters.department)
      }
      if (filters?.search) params.set("search", filters.search)
      if (filters?.isPlaced !== undefined) params.set("is_placed", filters.isPlaced.toString())
      if (filters?.hasHigherStudies !== undefined) params.set("has_higher_studies", filters.hasHigherStudies.toString())
      if (filters?.hasStartup !== undefined) params.set("has_startup", filters.hasStartup.toString())

      // Add timestamp to prevent caching
      params.set("_t", Date.now().toString())

      // Fetch real-time data from API
      const response = await fetch(`/api/stats?${params.toString()}`, { 
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
      const data = await response.json()
      
      // Check if data has the expected structure
      if (data && data.success && data.data) {
        setStats({
          total: data.data.total || 0,
          placed: data.data.placed || 0,
          higherStudies: data.data.higherStudies || 0,
          startups: data.data.startups || 0
        })
      } else {
        console.error("Invalid data format received:", data)
        // Set default values if data is invalid
        setStats({
          total: 0,
          placed: 0,
          higherStudies: 0,
          startups: 0
        })
      }
      
      setLoading(false)
    } catch (error) {
      console.error("Error fetching stats:", error)
      setLoading(false)
    }
  }

  const fetchActivityStats = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      // Add filters to API call
      if (filters?.passingYear && filters.passingYear !== "all") {
        params.set("passing_year", filters.passingYear)
      }
      if (filters?.department && filters.department !== "all") {
        params.set("department", filters.department)
      }
      if (filters?.search) params.set("search", filters.search)
      if (filters?.activityType) params.set("activity_type", filters.activityType)

      // In a real implementation, this would call a different API endpoint
      // For now, we'll simulate the data
      setActivityStats({
        total: 120,
        curricular: 70,
        extracurricular: 50
      })
      setLoading(false)
    } catch (error) {
      console.error("Error fetching activity stats:", error)
      setLoading(false)
    }
  }

  const careerCards = [
    {
      title: "Total Students",
      value: stats.total,
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Placed",
      value: stats.placed,
      icon: Briefcase,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
      percentage: stats.total > 0 ? ((stats.placed / stats.total) * 100).toFixed(1) : "0",
    },
    {
      title: "Higher Studies",
      value: stats.higherStudies,
      icon: GraduationCap,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      percentage: stats.total > 0 ? ((stats.higherStudies / stats.total) * 100).toFixed(1) : "0",
    },
    {
      title: "Startups",
      value: stats.startups,
      icon: Rocket,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
      percentage: stats.total > 0 ? ((stats.startups / stats.total) * 100).toFixed(1) : "0",
    },
  ]

  const activityCards = [
    {
      title: "Total Activities",
      value: activityStats.total,
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Curricular",
      value: activityStats.curricular,
      icon: BookOpen,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
      percentage: activityStats.total > 0 ? ((activityStats.curricular / activityStats.total) * 100).toFixed(1) : "0",
    },
    {
      title: "Extracurricular",
      value: activityStats.extracurricular,
      icon: Award,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      percentage: activityStats.total > 0 ? ((activityStats.extracurricular / activityStats.total) * 100).toFixed(1) : "0",
    },
  ]

  const cards = viewType === "career" ? careerCards : activityCards

  useEffect(() => {
    if (viewType === "career") {
      fetchStats()
    } else {
      fetchActivityStats()
    }
  }, [filters, viewType])

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-full ${card.bgColor}`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </p>
                  <h3 className="text-2xl font-bold">
                    {loading ? "-" : card.value}
                  </h3>
                </div>
              </div>
              {card.percentage && (
                <div className="text-sm font-medium">
                  {loading ? "-" : `${card.percentage}%`}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
