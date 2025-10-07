"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Phone, ExternalLink } from "lucide-react"

interface Student {
  student_ID: number
  Student_Name: string
  Student_Department: string
  passing_year: number
  Email: string
  Contact_Number: string
  Placed_Company_Name: string
  Designation: string
  package: number
  Offer_Letter_Link: string
  Higher_Studies_University_Name: string
  Higher_Studies_Country: string
  Higher_Studies_Course_Name: string
  Startup_Name: string
}

interface MobileStudentCardProps {
  student: Student
}

export function MobileStudentCard({ student }: MobileStudentCardProps) {
  const getCareerStatus = () => {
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

  const careerStatus = getCareerStatus()

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium">{student.Student_Name}</h3>
              <p className="text-sm text-muted-foreground">ID: {student.student_ID}</p>
            </div>
            <Badge variant={careerStatus.variant}>{careerStatus.status}</Badge>
          </div>

          {/* Department and Year */}
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-medium">Department:</span> {student.Student_Department}
            </p>
            <p className="text-sm">
              <span className="font-medium">Passing Year:</span> {student.passing_year}
            </p>
          </div>

          {/* Contact */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-3 h-3" />
              {student.Email}
            </div>
            {student.Contact_Number && student.Contact_Number !== "NA" && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-3 h-3" />
                {student.Contact_Number}
              </div>
            )}
          </div>

          {/* Career Details */}
          {careerStatus.company && (
            <div className="space-y-1">
              <p className="text-sm">
                <span className="font-medium">Company/Institution:</span> {careerStatus.company}
              </p>
              {student.Designation && student.Designation !== "NA" && (
                <p className="text-sm">
                  <span className="font-medium">Role:</span> {student.Designation}
                </p>
              )}
              {student.package && formatPackage(student.package) && (
                <p className="text-sm">
                  <span className="font-medium">Package:</span> {formatPackage(student.package)}
                </p>
              )}
              {student.Higher_Studies_Course_Name && student.Higher_Studies_Course_Name !== "NA" && (
                <p className="text-sm">
                  <span className="font-medium">Course:</span> {student.Higher_Studies_Course_Name}
                </p>
              )}
              {student.Higher_Studies_Country && student.Higher_Studies_Country !== "NA" && (
                <p className="text-sm">
                  <span className="font-medium">Country:</span> {student.Higher_Studies_Country}
                </p>
              )}
            </div>
          )}

          {/* Offer Letter Link */}
          {student.Offer_Letter_Link && student.Offer_Letter_Link !== "NA" && (
            <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" asChild>
              <a href={student.Offer_Letter_Link} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-3 h-3 mr-1" />
                View Offer Letter
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
