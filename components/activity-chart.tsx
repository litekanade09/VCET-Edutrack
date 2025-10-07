"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import type { FilterState } from "@/hooks/use-filters"

interface ActivityChartProps {
  filters?: FilterState
}

interface ChartData {
  name: string
  value: number
  color: string
  [key: string]: any
}

export function ActivityChart({ filters }: ActivityChartProps) {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChartData()
  }, [filters])

  const fetchChartData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      // Add existing filters
      if (filters?.passingYear && filters.passingYear !== "all") {
        params.set("passing_year", filters.passingYear)
      }
      if (filters?.department && filters.department !== "all") {
        params.set("department", filters.department)
      }
      if (filters?.search) params.set("search", filters.search)
      if (filters?.activityType) params.set("activity_type", filters.activityType)

      // In a real implementation, this would call an API endpoint
      // For now, we'll simulate the data based on the activity type
      let curricular = 70
      let extracurricular = 50
      
      // Adjust data based on activity type filter
      if (filters?.activityType === "curricular") {
        curricular = 70
        extracurricular = 0
      } else if (filters?.activityType === "extracurricular") {
        curricular = 0
        extracurricular = 50
      }

      const data: ChartData[] = []
      
      if (curricular > 0) {
        data.push({ 
          name: "Curricular", 
          value: curricular, 
          color: "#10b981" // emerald-500
        })
      }
      
      if (extracurricular > 0) {
        data.push({ 
          name: "Extracurricular", 
          value: extracurricular, 
          color: "#3b82f6" // blue-500
        })
      }

      setChartData(data)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching activity chart data:", error)
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0]
      const total = chartData.reduce((sum, item) => sum + item.value, 0)
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : "0.0"
      
      return (
        <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: data.payload.color }}
            />
            <p className="font-semibold text-gray-900">{data.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-lg font-bold text-gray-900">{data.value} activities</p>
            <p className="text-sm text-gray-600">{percentage}% of total</p>
          </div>
        </div>
      )
    }
    return null
  }

  const getPercent = (name: string) => {
    const total = chartData.reduce((sum, item) => sum + item.value, 0)
    if (total === 0) return "0.0"
    const item = chartData.find((d) => d.name === name)
    if (!item) return "0.0"
    return ((item.value / total) * 100).toFixed(1)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Activities Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-80 flex items-center justify-center">
            <div className="text-sm text-muted-foreground">Loading chart...</div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="h-80 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={130}
                  paddingAngle={3}
                  dataKey="value"
                  isAnimationActive={true}
                  animationBegin={0}
                  animationDuration={1000}
                  stroke="#ffffff"
                  strokeWidth={3}
                  style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={60}
                  iconType="circle"
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value, entry: any) => (
                    <span 
                      className="text-sm font-medium"
                      style={{ color: entry.color }}
                    >
                      {`${value} (${getPercent(value)}%)`}
                    </span>
                  )}
                />
              </PieChart>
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