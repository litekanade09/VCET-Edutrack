"use client"

import { useState, useCallback } from "react"

export interface FilterState {
  passingYear: string
  department: string
  isPlaced: boolean
  hasHigherStudies: boolean
  hasStartup: boolean
  search: string
}

export interface UseFiltersReturn {
  filters: FilterState
  updateFilter: (key: keyof FilterState, value: any) => void
  clearFilters: () => void
  getQueryParams: () => URLSearchParams
  hasActiveFilters: boolean
}

export function useFilters(): UseFiltersReturn {
  const [filters, setFilters] = useState<FilterState>({
    passingYear: "",
    department: "",
    isPlaced: false,
    hasHigherStudies: false,
    hasStartup: false,
    search: "",
  })

  const updateFilter = useCallback((key: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({
      passingYear: "",
      department: "",
      isPlaced: false,
      hasHigherStudies: false,
      hasStartup: false,
      search: "",
    })
  }, [])

  const getQueryParams = useCallback(() => {
    const params = new URLSearchParams()

    if (filters.passingYear) params.set("passing_year", filters.passingYear)
    if (filters.department) params.set("department", filters.department)
    if (filters.isPlaced) params.set("is_placed", "true")
    if (filters.hasHigherStudies) params.set("has_higher_studies", "true")
    if (filters.hasStartup) params.set("has_startup", "true")
    if (filters.search) params.set("search", filters.search)

    return params
  }, [filters])

  const hasActiveFilters = Object.values(filters).some((value) => (typeof value === "boolean" ? value : value !== ""))

  return {
    filters,
    updateFilter,
    clearFilters,
    getQueryParams,
    hasActiveFilters,
  }
}
