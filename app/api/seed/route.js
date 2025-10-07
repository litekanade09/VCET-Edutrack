import { seedSampleData, testConnection } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Test connection first
    const connected = await testConnection();
    if (!connected) {
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 })
    }
    
    await seedSampleData()
    return NextResponse.json({ message: "Database seeded successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error seeding database:", error)
    return NextResponse.json({ error: "Failed to seed database: " + error.message }, { status: 500 })
  }
}