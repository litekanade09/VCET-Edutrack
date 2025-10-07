import { executeQuery } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Get unique values for all filter dropdowns
    const queries = {
      departments:
        "SELECT DISTINCT Student_Department FROM students WHERE Student_Department IS NOT NULL ORDER BY Student_Department",
      passingYears:
        "SELECT DISTINCT passing_year FROM students WHERE passing_year IS NOT NULL ORDER BY passing_year DESC",
      placedCompanies:
        "SELECT DISTINCT Placed_Company_Name FROM students WHERE Placed_Company_Name != 'NA' AND Placed_Company_Name IS NOT NULL ORDER BY Placed_Company_Name",
      higherStudiesUniversities:
        "SELECT DISTINCT Higher_Studies_University_Name FROM students WHERE Higher_Studies_University_Name != 'NA' AND Higher_Studies_University_Name IS NOT NULL ORDER BY Higher_Studies_University_Name",
      startups:
        "SELECT DISTINCT Startup_Name FROM students WHERE Startup_Name != 'NA' AND Startup_Name IS NOT NULL ORDER BY Startup_Name",
    }

    const results = {}

    // Execute all queries
    for (const [key, query] of Object.entries(queries)) {
      const data = await executeQuery(query)
      results[key] = data.map((row) => Object.values(row)[0])
    }

    return NextResponse.json({
      success: true,
      data: results,
    })
  } catch (error) {
    console.error("Error fetching filter options:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch filter options" }, { status: 500 })
  }
}
