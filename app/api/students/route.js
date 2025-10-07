import { executeQuery } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET(request) {
  try {
    // Extract filter parameters from URL
    const { searchParams } = new URL(request.url)
    // Support both old and new param names used by the client
    const passingYear = searchParams.get("passingYear") || searchParams.get("passing_year")
    const department = searchParams.get("department")
    const isPlaced = searchParams.get("placement") || searchParams.get("is_placed")
    const hasHigherStudies = searchParams.get("higherStudies") || searchParams.get("has_higher_studies")
    const hasStartup = searchParams.get("startup") || searchParams.get("has_startup")
    const search = searchParams.get("search")

    // Pagination and sorting
    const pageRaw = searchParams.get("page") || "1"
    const limitRaw = searchParams.get("limit") || "10"
    const page = Number.parseInt(pageRaw, 10)
    const limit = Number.parseInt(limitRaw, 10)

    // Validate numbers to avoid NaN and SQL issues
    const safePage = Number.isFinite(page) && page > 0 ? page : 1
    const safeLimit = Number.isFinite(limit) && limit > 0 && limit <= 100 ? limit : 10

    // Auto-sort based on filters
    let defaultSortBy = "student_ID"
    let defaultSortOrder = "asc"
    
    // Auto-sort for placed students by package (high to low)
    if (isPlaced === "true") {
      defaultSortBy = "package"
      defaultSortOrder = "desc"
    }
    // Auto-sort for higher studies by course type (MBA > MTech > MS)
    else if (hasHigherStudies === "true") {
      defaultSortBy = "Higher_Studies_Course_Name"
      defaultSortOrder = "desc"
    }
    
    // Sanitize sorting against an allowlist of columns
    const allowedSortColumns = new Set([
      "student_ID",
      "Student_Name",
      "Student_Department",
      "passing_year",
      "Email",
      "Placed_Company_Name",
      "package",
      "Higher_Studies_University_Name",
      "Higher_Studies_Course_Name",
      "Startup_Name",
      "created_at",
      "updated_at",
    ])
    const sortByCandidate = searchParams.get("sortBy") || defaultSortBy
    const sortBy = allowedSortColumns.has(sortByCandidate) ? sortByCandidate : defaultSortBy
    const sortOrderCandidate = (searchParams.get("sortOrder") || defaultSortOrder).toLowerCase()
    const sortOrder = sortOrderCandidate === "desc" ? "desc" : "asc"

    // Build dynamic WHERE clause
    const whereConditions = []
    const queryParams = []

    if (passingYear) {
      whereConditions.push("passing_year = ?")
      queryParams.push(passingYear)
    }

    if (department) {
      whereConditions.push("Student_Department = ?")
      queryParams.push(department)
    }

    // Boolean filters
    if (isPlaced === "true") {
      whereConditions.push("Placed_Company_Name != 'NA' AND Placed_Company_Name IS NOT NULL")
    }

    if (hasHigherStudies === "true") {
      whereConditions.push("Higher_Studies_University_Name != 'NA' AND Higher_Studies_University_Name IS NOT NULL")
    }

    if (hasStartup === "true") {
      whereConditions.push("Startup_Name != 'NA' AND Startup_Name IS NOT NULL")
    }

    // Search filter
    if (search) {
      whereConditions.push("(Student_Name LIKE ? OR Student_Department LIKE ? OR Email LIKE ?)")
      const searchTerm = `%${search}%`
      queryParams.push(searchTerm, searchTerm, searchTerm)
    }

    // Construct the final WHERE clause
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Calculate pagination
    const offset = (safePage - 1) * safeLimit

    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) as total FROM students ${whereClause}`
    const countResult = await executeQuery(countQuery, queryParams)
    const total = countResult[0].total

    // Get paginated and sorted data
    // Inline validated numeric LIMIT/OFFSET to avoid prepared statement issues
    const dataQuery = `
      SELECT * FROM students 
      ${whereClause} 
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ${safeLimit} OFFSET ${offset}
    `

    // Execute the query
    const students = await executeQuery(dataQuery, queryParams)

    // Return the results with pagination details
    return NextResponse.json({
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error("Error fetching students:", error)
    return NextResponse.json({ error: "Failed to fetch students: " + error.message }, { status: 500 })
  }
}
