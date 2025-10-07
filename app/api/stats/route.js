import { executeQuery } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)

    // Extract filter parameters (same as students endpoint)
    const passingYear = searchParams.get("passing_year")
    const department = searchParams.get("department")
    const placedCompany = searchParams.get("placed_company")
    const higherStudiesUniversity = searchParams.get("higher_studies_university")
    const startupName = searchParams.get("startup_name")
    const isPlaced = searchParams.get("is_placed")
    const hasHigherStudies = searchParams.get("has_higher_studies")
    const hasStartup = searchParams.get("has_startup")
    const search = searchParams.get("search")

    // Build dynamic WHERE clause (same logic as students endpoint)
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

    if (placedCompany) {
      whereConditions.push("Placed_Company_Name = ?")
      queryParams.push(placedCompany)
    }

    if (higherStudiesUniversity) {
      whereConditions.push("Higher_Studies_University_Name = ?")
      queryParams.push(higherStudiesUniversity)
    }

    if (startupName) {
      whereConditions.push("Startup_Name = ?")
      queryParams.push(startupName)
    }

    if (isPlaced === "true") {
      whereConditions.push("Placed_Company_Name != 'NA' AND Placed_Company_Name IS NOT NULL")
    }

    if (hasHigherStudies === "true") {
      whereConditions.push("Higher_Studies_University_Name != 'NA' AND Higher_Studies_University_Name IS NOT NULL")
    }

    if (hasStartup === "true") {
      whereConditions.push("Startup_Name != 'NA' AND Startup_Name IS NOT NULL")
    }

    if (search) {
      whereConditions.push("Student_Name LIKE ?")
      queryParams.push(`%${search}%`)
    }

    // Build WHERE clause
    const whereClause = whereConditions.length > 0 ? " WHERE " + whereConditions.join(" AND ") : ""

    // Execute statistics queries
    const totalStudentsQuery = `SELECT COUNT(*) as total FROM students${whereClause}`
    const placedStudentsQuery = `SELECT COUNT(*) as placed FROM students${whereClause} ${whereConditions.length > 0 ? "AND" : "WHERE"} Placed_Company_Name != 'NA' AND Placed_Company_Name IS NOT NULL`
    const higherStudiesQuery = `SELECT COUNT(*) as higher_studies FROM students${whereClause} ${whereConditions.length > 0 ? "AND" : "WHERE"} Higher_Studies_University_Name != 'NA' AND Higher_Studies_University_Name IS NOT NULL`
    const startupsQuery = `SELECT COUNT(*) as startups FROM students${whereClause} ${whereConditions.length > 0 ? "AND" : "WHERE"} Startup_Name != 'NA' AND Startup_Name IS NOT NULL`

    // Department-wise career distribution
    const departmentStatsQuery = `
      SELECT 
        Student_Department,
        COUNT(*) as total,
        SUM(CASE WHEN Placed_Company_Name != 'NA' AND Placed_Company_Name IS NOT NULL THEN 1 ELSE 0 END) as placed,
        SUM(CASE WHEN Higher_Studies_University_Name != 'NA' AND Higher_Studies_University_Name IS NOT NULL THEN 1 ELSE 0 END) as higher_studies,
        SUM(CASE WHEN Startup_Name != 'NA' AND Startup_Name IS NOT NULL THEN 1 ELSE 0 END) as startups
      FROM students${whereClause}
      GROUP BY Student_Department
      ORDER BY Student_Department
    `

    const [totalResult] = await executeQuery(totalStudentsQuery, queryParams)
    const [placedResult] = await executeQuery(placedStudentsQuery, queryParams)
    const [higherStudiesResult] = await executeQuery(higherStudiesQuery, queryParams)
    const [startupsResult] = await executeQuery(startupsQuery, queryParams)
    const departmentStats = await executeQuery(departmentStatsQuery, queryParams)

    const stats = {
      total: totalResult.total,
      placed: placedResult.placed,
      higherStudies: higherStudiesResult.higher_studies,
      startups: startupsResult.startups,
      departmentWise: departmentStats,
    }

    return NextResponse.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error fetching statistics:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch statistics" }, { status: 500 })
  }
}
