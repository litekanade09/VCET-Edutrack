"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import type { FilterState } from "@/hooks/use-filters"

interface DepartmentChartProps {
  filters?: FilterState
}

interface DepartmentData {
  department: string
  placed: number
  higherStudies: number
  startups: number
  total: number
}

export function DepartmentChart({ filters }: DepartmentChartProps) {
  const [chartData, setChartData] = useState<DepartmentData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDepartmentData()
  }, [filters])

  const fetchDepartmentData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      // Add filters to API call
      if (filters?.passingYear && filters.passingYear !== "all") {
        params.set("passing_year", filters.passingYear)
      }
      if (filters?.isPlaced) params.set("is_placed", "true")
      if (filters?.hasHigherStudies) params.set("has_higher_studies", "true")
      if (filters?.hasStartup) params.set("has_startup", "true")
      if (filters?.search) params.set("search", filters.search)

      const response = await fetch(`/api/stats?${params.toString()}`)
      const result = await response.json()

      if (result.success && result.data.departmentWise) {
        const formattedData = result.data.departmentWise.map((dept: any) => ({
          department:
            dept.Student_Department.length > 20
              ? dept.Student_Department.substring(0, 20) + "..."
              : dept.Student_Department,
          placed: dept.placed,
          higherStudies: dept.higher_studies,
          startups: dept.startups,
          total: dept.total,
        }))
        setChartData(formattedData)
      }
    } catch (error) {
      console.error("Error fetching department data:", error)
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value} students
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Department-wise Career Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-80 flex items-center justify-center">
            <div className="text-sm text-muted-foreground">Loading chart...</div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="department"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                  stroke="hsl(var(--foreground))"
                />
                <YAxis stroke="hsl(var(--foreground))" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="placed" fill="hsl(var(--chart-1))" name="Placed" />
                <Bar dataKey="higherStudies" fill="hsl(var(--chart-2))" name="Higher Studies" />
                <Bar dataKey="startups" fill="hsl(var(--chart-3))" name="Startups" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-80 flex items-center justify-center">
            <div className="text-sm text-muted-foreground">No data available</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
