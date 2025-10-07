"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, ArrowUpDown, ExternalLink, Loader2, Mail, Phone, RefreshCw } from "lucide-react"
import type { FilterState } from "@/hooks/use-filters"
// Use live API instead of mock data
interface Student {
  student_ID: number
  Student_Name: string
  Student_Department: string
  passing_year: number
  Email: string
  Contact_Number?: string
  Placed_Company_Name?: string
  Designation?: string
  package?: number
  Offer_Letter_Link?: string
  Higher_Studies_University_Name?: string
  Higher_Studies_Course_Name?: string
  Higher_Studies_Country?: string
  Startup_Name?: string
}

interface StudentsTableProps {
  filters?: FilterState
  viewType?: "career" | "activities"
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

export function StudentsTable({ filters, viewType = "career" }: StudentsTableProps) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [sortField, setSortField] = useState<string>("")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [realtimeEnabled, setRealtimeEnabled] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [updatedStudentId, setUpdatedStudentId] = useState<number | null>(null)
  const [updateType, setUpdateType] = useState<'update' | 'add' | 'remove' | null>(null)

  // Optional polling when "Live" is enabled
  useEffect(() => {
    let interval: any
    if (realtimeEnabled) {
      interval = setInterval(() => {
        if (viewType === "career") {
          fetchStudents()
        } else {
          fetchStudentActivities()
        }
      }, 5000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [realtimeEnabled, filters, pagination.page, pagination.limit, sortField, sortDirection, viewType])

  // Fetch students when filters or pagination changes
  useEffect(() => {
    if (viewType === "career") {
      fetchStudents()
    } else {
      fetchStudentActivities()
    }
  }, [filters, pagination.page, pagination.limit, sortField, sortDirection, viewType])

  const fetchStudentActivities = async () => {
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
      
      params.set("page", pagination.page.toString())
      params.set("limit", pagination.limit.toString())

      // In a real implementation, this would call an API endpoint
      // For now, we'll simulate the data
      const mockActivities = [
        {
          student_ID: 1,
          Student_Name: "John Doe",
          Student_Department: "Computer Engineering",
          passing_year: 2023,
          activity_type: "curricular",
          activity_name: "Technical Paper Presentation",
          activity_date: "2023-03-15",
          activity_description: "Presented a paper on AI advancements"
        },
        {
          student_ID: 2,
          Student_Name: "Jane Smith",
          Student_Department: "Information Technology",
          passing_year: 2023,
          activity_type: "extracurricular",
          activity_name: "College Sports Meet",
          activity_date: "2023-02-10",
          activity_description: "Won gold medal in 100m sprint"
        },
        {
          student_ID: 3,
          Student_Name: "Alex Johnson",
          Student_Department: "Computer Engineering",
          passing_year: 2023,
          activity_type: "curricular",
          activity_name: "Hackathon",
          activity_date: "2023-04-05",
          activity_description: "Participated in 24-hour coding challenge"
        },
        {
          student_ID: 4,
          Student_Name: "Sarah Williams",
          Student_Department: "Electronics Engineering",
          passing_year: 2023,
          activity_type: "extracurricular",
          activity_name: "Cultural Festival",
          activity_date: "2023-01-20",
          activity_description: "Performed in dance competition"
        },
        {
          student_ID: 5,
          Student_Name: "Michael Brown",
          Student_Department: "Information Technology",
          passing_year: 2023,
          activity_type: "curricular",
          activity_name: "Workshop",
          activity_date: "2023-05-12",
          activity_description: "Attended cloud computing workshop"
        }
      ]
      
      // Filter based on activity type
      let filteredActivities = [...mockActivities]
      if (filters?.activityType === "curricular") {
        filteredActivities = mockActivities.filter(a => a.activity_type === "curricular")
      } else if (filters?.activityType === "extracurricular") {
        filteredActivities = mockActivities.filter(a => a.activity_type === "extracurricular")
      }
      
      // If real-time is enabled, simulate random updates
      if (realtimeEnabled && students.length > 0) {
        const randomIndex = Math.floor(Math.random() * 3);
        const updateTypes = ['update', 'add', 'remove'];
        const selectedUpdateType = updateTypes[randomIndex];
        
        if (selectedUpdateType === 'update' && filteredActivities.length > 0) {
          // Update a random activity
          const randomActivityIndex = Math.floor(Math.random() * filteredActivities.length);
          const activityToUpdate = {...filteredActivities[randomActivityIndex]};
          
          // Update activity name with timestamp to show change
          activityToUpdate.activity_name = `${activityToUpdate.activity_name} (Updated)`;
          filteredActivities[randomActivityIndex] = activityToUpdate;
          
          // Set updated student ID for highlighting
          setUpdatedStudentId(activityToUpdate.student_ID);
          setUpdateType('update');
        } 
        else if (selectedUpdateType === 'add') {
          // Add a new activity
          const newActivity = {
            student_ID: Date.now(),
            Student_Name: "New Student",
            Student_Department: "Computer Engineering",
            passing_year: 2023,
            activity_type: Math.random() > 0.5 ? "curricular" : "extracurricular",
            activity_name: `New Activity ${new Date().toLocaleTimeString()}`,
            activity_date: new Date().toISOString().split('T')[0],
            activity_description: "Automatically generated activity"
          };
          
          filteredActivities.unshift(newActivity);
          
          // Set updated student ID for highlighting
          setUpdatedStudentId(newActivity.student_ID);
          setUpdateType('add');
        }
      }
      
      setStudents(filteredActivities)
      setPagination((prev) => ({
        ...prev,
        total: 20, // Mock total count
        totalPages: Math.ceil(20 / pagination.limit),
      }))
      setLastUpdate(new Date())
    } catch (error) {
      console.error("Error fetching student activities:", error)
    } finally {
      // Add a small delay to show loading state for better UX
      setTimeout(() => {
        setLoading(false)
      }, 300)
    }
  }

  // Reset highlight effect after a delay
  useEffect(() => {
    if (updatedStudentId !== null) {
      const timer = setTimeout(() => {
        setUpdatedStudentId(null);
        setUpdateType(null);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [updatedStudentId]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams()

      // Add filters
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

      // Add pagination
      params.set("page", pagination.page.toString())
      params.set("limit", pagination.limit.toString())
      
      // Add sorting parameters
      if (sortField) {
        params.set("sortBy", sortField)
        params.set("sortOrder", sortDirection)
      }
      const res = await fetch(`/api/students?${params.toString()}`, { cache: 'no-store' })
      const result = await res.json()
      if (res.ok) {
        setStudents(result.students as Student[])
        setPagination((prev) => ({
          ...prev,
          total: result.pagination?.total ?? result.students.length,
          totalPages: result.pagination?.totalPages ?? Math.ceil((result.pagination?.total ?? result.students.length) / pagination.limit),
        }))
        setLastUpdate(new Date())
      } else {
        console.error("Failed to load students:", result)
      }
    } catch (error) {
      console.error("Error fetching students:", error)
    } finally {
      // Add a small delay to show loading state for better UX
      setTimeout(() => {
        setLoading(false)
      }, 300)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }))
  }

  const handleLimitChange = (newLimit: string) => {
    setPagination((prev) => ({ ...prev, limit: Number.parseInt(newLimit), page: 1 }))
  }

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
    
    // Reset to page 1 when sorting changes
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const getCareerStatus = (student: Student) => {
    if (student.Placed_Company_Name && student.Placed_Company_Name !== "NA") {
      return { status: "Placed", variant: "default" as const, company: student.Placed_Company_Name }
    }
    if (student.Higher_Studies_University_Name && student.Higher_Studies_University_Name !== "NA") {
      return {
        status: "Higher Studies",
        variant: "secondary" as const,
        company: student.Higher_Studies_University_Name,
      }
    }
    if (student.Startup_Name && student.Startup_Name !== "NA") {
      return { status: "Startup", variant: "outline" as const, company: student.Startup_Name }
    }
    return { status: "Other", variant: "outline" as const, company: null }
  }

  const formatPackage = (packageAmount: number) => {
    if (!packageAmount) return null
    return `₹${packageAmount.toLocaleString()}`
  }

  const SortableHeader = ({ field, children }: { field: string; children: React.ReactNode }) => (
    <TableHead>
      <Button
        variant="ghost"
        size="sm"
        className="h-auto p-0 font-medium hover:bg-transparent"
        onClick={() => handleSort(field)}
      >
        {children}
        <ArrowUpDown className="ml-2 h-3 w-3" />
      </Button>
    </TableHead>
  )

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{viewType === "career" ? "Students Data" : "Student Activities"}</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Show</span>
              <Select value={pagination.limit.toString()} disabled>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
              </Select>
              <span className="text-sm text-muted-foreground">entries</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin mb-2" />
            <div className="text-sm text-muted-foreground">Loading {viewType === "career" ? "students data" : "student activities"}...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{viewType === "career" ? "Students Data" : "Student Activities"}</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Show</span>
            <Select value={pagination.limit.toString()} onValueChange={handleLimitChange}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">entries</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {students.length > 0 ? (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  {viewType === "career" ? (
                    <TableRow>
                      <SortableHeader field="student_ID">ID</SortableHeader>
                      <SortableHeader field="Student_Name">Name</SortableHeader>
                      <SortableHeader field="Student_Department">Department</SortableHeader>
                      <SortableHeader field="passing_year">Year</SortableHeader>
                      <TableHead>Contact</TableHead>
                      <TableHead>Career Status</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <SortableHeader field="student_ID">ID</SortableHeader>
                      <SortableHeader field="Student_Name">Name</SortableHeader>
                      <SortableHeader field="Student_Department">Department</SortableHeader>
                      <SortableHeader field="passing_year">Year</SortableHeader>
                      <TableHead>Activity Type</TableHead>
                      <TableHead>Activity Name</TableHead>
                      <TableHead>Activity Date</TableHead>
                    </TableRow>
                  )}
                </TableHeader>
                <TableBody>
                  {students.map((student) => {
                    const careerStatus = getCareerStatus(student)
                    return (
                      <TableRow key={student.student_ID} className={updatedStudentId === student.student_ID ? 
                        (updateType === 'add' ? 'bg-green-50 dark:bg-green-950/30 animate-pulse' : 
                         updateType === 'update' ? 'bg-blue-50 dark:bg-blue-950/30 animate-pulse' : '') : ''}>
                        <TableCell className="font-medium">{student.student_ID}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{student.Student_Name}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {student.Email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {student.Student_Department.length > 30
                              ? student.Student_Department.substring(0, 30) + "..."
                              : student.Student_Department}
                          </div>
                        </TableCell>
                        <TableCell>{student.passing_year}</TableCell>
                        {viewType === "career" ? (
                          <>
                            <TableCell>
                              {student.Contact_Number && student.Contact_Number !== "NA" && (
                                <div className="flex items-center gap-1 text-sm">
                                  <Phone className="w-3 h-3" />
                                  {student.Contact_Number}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={careerStatus.variant}>{careerStatus.status}</Badge>
                              {careerStatus.company && (
                                <div className="text-xs text-muted-foreground mt-1">{careerStatus.company}</div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                {student.Designation && student.Designation !== "NA" && (
                                  <div className="text-xs">
                                    <span className="font-medium">Role:</span> {student.Designation}
                                  </div>
                                )}
                                {student.package && formatPackage(student.package) && (
                                  <div className="text-xs">
                                    <span className="font-medium">Package:</span> {formatPackage(student.package)}
                                  </div>
                                )}
                                {student.Higher_Studies_Course_Name && student.Higher_Studies_Course_Name !== "NA" && (
                                  <div className="text-xs">
                                    <span className="font-medium">Course:</span> {student.Higher_Studies_Course_Name}
                                  </div>
                                )}
                                {student.Higher_Studies_Country && student.Higher_Studies_Country !== "NA" && (
                                  <div className="text-xs">
                                    <span className="font-medium">Country:</span> {student.Higher_Studies_Country}
                                  </div>
                                )}
                                {student.Offer_Letter_Link && student.Offer_Letter_Link !== "NA" && (
                                  <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" asChild>
                                    <a href={student.Offer_Letter_Link} target="_blank" rel="noopener noreferrer">
                                      <ExternalLink className="w-3 h-3 mr-1" />
                                      Offer Letter
                                    </a>
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell>
                              <Badge variant={student.activity_type === "curricular" ? "default" : "secondary"}>
                                {student.activity_type === "curricular" ? "Curricular" : "Extracurricular"}
                              </Badge>
                            </TableCell>
                            <TableCell className={`transition-all duration-500 ${updatedStudentId === student.student_ID ? 'bg-yellow-100 dark:bg-yellow-900/30' : ''}`}>
                              {student.activity_name}
                              {updatedStudentId === student.student_ID && updateType === 'update' && (
                                <Badge variant="outline" className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-300">
                                  Updated
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>{student.activity_date}</TableCell>
                          </>
                        )}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} entries
                </div>
                {lastUpdate && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground ml-4">
                    <span className="flex items-center">
                      <Badge variant={updateType === 'add' ? "success" : updateType === 'remove' ? "destructive" : "outline"} className="mr-1">
                        {updateType === 'add' ? 'New' : updateType === 'remove' ? 'Removed' : 'Updated'}
                      </Badge>
                      Last update: {lastUpdate.toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={realtimeEnabled ? "default" : "outline"}
                  size="sm"
                  className="h-8 mr-2"
                  onClick={() => setRealtimeEnabled(!realtimeEnabled)}
                >
                  {realtimeEnabled ? (
                    <>
                      <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                      Live
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Enable Live
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = i + 1
                    return (
                      <Button
                        key={pageNum}
                        variant={pagination.page === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                  {pagination.totalPages > 5 && (
                    <>
                      <span className="text-muted-foreground">...</span>
                      <Button
                        variant={pagination.page === pagination.totalPages ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pagination.totalPages)}
                        className="w-8 h-8 p-0"
                      >
                        {pagination.totalPages}
                      </Button>
                    </>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">No students found</div>
              <div className="text-xs text-muted-foreground mt-1">Try adjusting your filters</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
