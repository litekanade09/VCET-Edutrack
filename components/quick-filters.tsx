"use client"

import { useEffect, useState, useCallback } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface FilterOptions {
  departments: string[]
  passingYears: number[]
  placedCompanies: string[]
  higherStudiesUniversities: string[]
  startups: string[]
}

interface FilterState {
  passingYear: string
  department: string
  isPlaced: boolean
  hasHigherStudies: boolean
  hasStartup: boolean
}

interface QuickFiltersProps {
  onFiltersChange?: (filters: FilterState) => void
  hideCareerFilters?: boolean
}

export function QuickFilters({ onFiltersChange, hideCareerFilters = false }: QuickFiltersProps) {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    departments: [],
    passingYears: [],
    placedCompanies: [],
    higherStudiesUniversities: [],
    startups: [],
  })

  const [filters, setFilters] = useState<FilterState>({
    passingYear: "all",
    department: "all",
    isPlaced: false,
    hasHigherStudies: false,
    hasStartup: false,
  })

  const [loading, setLoading] = useState(false)

  // Load live filter options from API
  useEffect(() => {
    let cancelled = false
    const loadFilters = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/filters", { cache: 'no-store' })
        const json = await res.json()
        if (!cancelled && res.ok && json?.data) {
          setFilterOptions({
            departments: json.data.departments || [],
            passingYears: json.data.passingYears || [],
            placedCompanies: json.data.placedCompanies || [],
            higherStudiesUniversities: json.data.higherStudiesUniversities || [],
            startups: json.data.startups || [],
          })
        }
      } catch (e) {
        console.error('Failed to load filters', e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadFilters()
    return () => { cancelled = true }
  }, [])

  // Only notify parent when filters change due to user interaction, not from props
  // This prevents the infinite update loop
  const notifyParentOfChanges = useCallback((newFilters: FilterState) => {
    if (onFiltersChange) {
      onFiltersChange(newFilters)
    }
  }, [onFiltersChange])

  const updateFilter = (key: keyof FilterState, value: any) => {
    // Convert display values to actual values for backend
    let processedValue = value;
    
    // No special processing needed for department codes
    
    // No special processing needed for passing year
    
    const newFilters = {
      ...filters,
      [key]: processedValue,
    }
    setFilters(newFilters)
    notifyParentOfChanges(newFilters)
  }

  const clearFilters = () => {
    const defaultFilters = {
      passingYear: "all",
      department: "all",
      isPlaced: false,
      hasHigherStudies: false,
      hasStartup: false,
    }
    setFilters(defaultFilters)
    notifyParentOfChanges(defaultFilters)
  }

  const hasActiveFilters = Object.values(filters).some((value) =>
    typeof value === "boolean" ? value : value !== "all",
  )

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">Loading filters...</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Dropdown Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Passing Year Filter */}
        <div className="space-y-2">
          <Label htmlFor="passing-year">Passing Year</Label>
          <Select
            value={filters.passingYear}
            onValueChange={(value) => updateFilter("passingYear", value)}
          >
            <SelectTrigger id="passing-year">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {filterOptions.passingYears.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Department Filter */}
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select
            value={filters.department}
            onValueChange={(value) => updateFilter("department", value)}
          >
            <SelectTrigger id="department">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {filterOptions.departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Checkbox Filters */}
      {!hideCareerFilters && (
        <div className="space-y-3">
          <Label className="text-sm font-medium">Career Status</Label>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="placed"
                checked={filters.isPlaced}
                onCheckedChange={(checked) => updateFilter("isPlaced", checked)}
              />
              <Label htmlFor="placed" className="text-sm font-normal">
                Placed
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="higher-studies"
                checked={filters.hasHigherStudies}
                onCheckedChange={(checked) => updateFilter("hasHigherStudies", checked)}
              />
              <Label htmlFor="higher-studies" className="text-sm font-normal">
                Higher Studies
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="startup"
                checked={filters.hasStartup}
                onCheckedChange={(checked) => updateFilter("hasStartup", checked)}
              />
              <Label htmlFor="startup" className="text-sm font-normal">
                Startup
              </Label>
            </div>
          </div>
        </div>
      )}

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-1"
          onClick={clearFilters}
        >
          <X className="h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </div>
  )
}
