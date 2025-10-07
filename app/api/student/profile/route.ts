import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/database";
import { JWT_COOKIE_NAME, verifyJwt } from "@/lib/auth";

async function getAuth(req: Request) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(new RegExp(`${JWT_COOKIE_NAME}=([^;]+)`));
  const token = match ? match[1] : "";
  const auth = await verifyJwt(token);
  return auth;
}

export async function GET(req: Request) {
  const auth = await getAuth(req);
  if (!auth || auth.role !== "student" || !auth.studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rows: any[] = await executeQuery(
    `SELECT student_ID, Student_Name, Email, Student_Department, passing_year, Contact_Number,
     Placed_Company_Name, Designation, package, Offer_Letter_Link,
     Higher_Studies_University_Name, Higher_Studies_Country, Higher_Studies_Course_Name,
     Startup_Name, extracurricular, co_curricular, career_details 
     FROM students WHERE student_ID = ?`,
    [auth.studentId]
  );
  return NextResponse.json({ profile: rows[0] || null });
}

export async function POST(req: Request) {
  const auth = await getAuth(req);
  if (!auth || auth.role !== "student" || !auth.studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  const body = await req.json();
  
  // Define allowed fields for profile update
  const allowedFields = [
    "Student_Name", "Email", "Student_Department", "passing_year", "Contact_Number",
    "Placed_Company_Name", "Designation", "package", "Offer_Letter_Link",
    "Higher_Studies_University_Name", "Higher_Studies_Country", "Higher_Studies_Course_Name",
    "Startup_Name", "career_details", "extracurricular", "co_curricular"
  ] as const;
  
  // Filter and validate the incoming data
  const updateData: Record<string, any> = {};
  for (const [key, value] of Object.entries(body)) {
    if (allowedFields.includes(key as any)) {
      // Handle special cases
      if (key === "package") {
        updateData[key] = value ? parseFloat(value) : null;
      } else if (key === "passing_year") {
        updateData[key] = value ? parseInt(value) : null;
      } else {
        updateData[key] = value || "";
      }
    }
  }
  
  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }
  
  // Build the update query
  const sets: string[] = [];
  const params: any[] = [];
  
  for (const [key, value] of Object.entries(updateData)) {
    sets.push(`${key} = ?`);
    params.push(value);
  }
  
  params.push(auth.studentId);
  
  try {
    await executeQuery(
      `UPDATE students SET ${sets.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE student_ID = ?`,
      params
    );
    
    return NextResponse.json({ success: true, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}


