"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import type { FilterState } from "@/hooks/use-filters"

interface CareerChartProps {
  filters?: FilterState
}

interface ChartData {
  name: string
  value: number
  color: string
  [key: string]: any
}

interface BarChartData {
  year: number
  maxPackage: number
  avgPackage: number
  minPackage: number
  mtech: number
  ms: number
  mba: number
}

interface DepartmentStats {
  Student_Department: string
  total: number
  placed: number
  higher_studies: number
  startups: number
}

export function CareerChart({ filters }: CareerChartProps) {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [barChartData, setBarChartData] = useState<BarChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [showBarChart, setShowBarChart] = useState(false)

  useEffect(() => {
    fetchChartData()
    
    // Check if filters are applied to show bar chart
    const hasFilters = filters && (
      filters.passingYear !== "all" ||
      filters.department !== "all" ||
      filters.isPlaced ||
      filters.hasHigherStudies ||
      filters.hasStartup ||
      filters.search !== ""
    )
    setShowBarChart(!!hasFilters)
  }, [filters])

  // Update only when filters change, no polling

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
      if (filters?.isPlaced) params.set("is_placed", "true")
      if (filters?.hasHigherStudies) params.set("has_higher_studies", "true")
      if (filters?.hasStartup) params.set("has_startup", "true")
      if (filters?.search) params.set("search", filters.search)

      // Fetch both pie chart and bar chart data
      const [statsResponse, studentsResponse] = await Promise.all([
        fetch(`/api/stats?${params.toString()}`, { cache: 'no-store' }),
        fetch(`/api/students?${params.toString()}`, { cache: 'no-store' })
      ])

      const [statsResult, studentsResult] = await Promise.all([
        statsResponse.json(),
        studentsResponse.json()
      ])

      if (statsResult.success) {
        const { placed, higherStudies, startups, total } = statsResult.data
        const unplaced = total - placed - higherStudies - startups

        const data: ChartData[] = [
          { name: "Placed", value: placed, color: "#10b981" },          // emerald-500
          { name: "Higher Studies", value: higherStudies, color: "#3b82f6" }, // blue-500
          { name: "Startups", value: startups, color: "#f59e0b" },      // amber-500
        ]

        if (unplaced > 0) {
          data.push({
            name: "Others",
            value: unplaced,
            color: "#6b7280", // gray-500
          })
        }

        setChartData(data.filter((item) => item.value > 0))
      }

      if (studentsResult.students) {
        // Process students data for bar chart
        const students = studentsResult.students
        const yearGroups = new Map<number, BarChartData>()

        students.forEach((student: any) => {
          const year = student.passing_year
          if (!yearGroups.has(year)) {
            yearGroups.set(year, {
              year,
              maxPackage: 0,
              avgPackage: 0,
              minPackage: Infinity,
              mtech: 0,
              ms: 0,
              mba: 0
            })
          }

          const group = yearGroups.get(year)!
          
          // Process placed students for package data
          if (student.Placed_Company_Name && student.Placed_Company_Name !== 'NA' && student.package) {
            const packageValue = parseFloat(student.package)
            group.maxPackage = Math.max(group.maxPackage, packageValue)
            group.minPackage = Math.min(group.minPackage, packageValue)
          }

          // Process higher studies students
          if (student.Higher_Studies_University_Name && student.Higher_Studies_University_Name !== 'NA') {
            const course = student.Higher_Studies_Course_Name?.toLowerCase() || ''
            if (course.includes('mba')) group.mba++
            else if (course.includes('mtech') || course.includes('m.tech')) group.mtech++
            else if (course.includes('ms') || course.includes('m.s')) group.ms++
          }
        })

        // Calculate averages and clean up data
        const barData = Array.from(yearGroups.values()).map(group => ({
          ...group,
          minPackage: group.minPackage === Infinity ? 0 : group.minPackage,
          avgPackage: group.maxPackage > 0 ? (group.maxPackage + group.minPackage) / 2 : 0
        })).sort((a, b) => a.year - b.year)

        setBarChartData(barData)
      }
    } catch (error) {
      console.error("Error fetching chart data:", error)
    } finally {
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
            <p className="text-lg font-bold text-gray-900">{data.value} students</p>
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
        <CardTitle>Career Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-80 flex items-center justify-center">
            <div className="text-sm text-muted-foreground">Loading chart...</div>
          </div>
        ) : showBarChart && barChartData.length > 0 ? (
          <div className="h-80 relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="year" 
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: '#d1d5db' }}
                  tickLine={{ stroke: '#d1d5db' }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: '#d1d5db' }}
                  tickLine={{ stroke: '#d1d5db' }}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-xl">
                          <p className="font-semibold text-gray-900 mb-2">Year: {label}</p>
                          <div className="space-y-1">
                            {data.maxPackage > 0 && (
                              <p className="text-sm">Max Package: ₹{data.maxPackage.toLocaleString()}</p>
                            )}
                            {data.avgPackage > 0 && (
                              <p className="text-sm">Avg Package: ₹{data.avgPackage.toLocaleString()}</p>
                            )}
                            {data.minPackage > 0 && (
                              <p className="text-sm">Min Package: ₹{data.minPackage.toLocaleString()}</p>
                            )}
                            {data.mba > 0 && <p className="text-sm">MBA: {data.mba} students</p>}
                            {data.mtech > 0 && <p className="text-sm">MTech: {data.mtech} students</p>}
                            {data.ms > 0 && <p className="text-sm">MS: {data.ms} students</p>}
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Legend />
                {filters?.isPlaced && (
                  <>
                    <Bar dataKey="maxPackage" fill="#ef4444" name="Max Package" />
                    <Bar dataKey="avgPackage" fill="#3b82f6" name="Avg Package" />
                    <Bar dataKey="minPackage" fill="#22c55e" name="Min Package" />
                  </>
                )}
                {filters?.hasHigherStudies && (
                  <>
                    <Bar dataKey="mba" fill="#8b5cf6" name="MBA" />
                    <Bar dataKey="mtech" fill="#f59e0b" name="MTech" />
                    <Bar dataKey="ms" fill="#06b6d4" name="MS" />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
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
