"use client";
import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type Profile = {
  student_ID: number;
  Student_Name: string;
  Email: string;
  Student_Department: string;
  passing_year: number;
  Contact_Number: string;
  Placed_Company_Name: string;
  Designation: string;
  package: number;
  Offer_Letter_Link: string;
  Higher_Studies_University_Name: string;
  Higher_Studies_Country: string;
  Higher_Studies_Course_Name: string;
  Startup_Name: string;
};

type CareerType = "placed" | "higher_studies" | "startup";

export default function StudentProfilePage() {
  const [currentStep, setCurrentStep] = useState<"basic" | "career" | "curricular" | "extracurricular">("basic");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittingCurricular, setSubmittingCurricular] = useState(false);
  const [submittingExtracurricular, setSubmittingExtracurricular] = useState(false);
  const [status, setStatus] = useState<{message: string; type: "success" | "error" | "none"}>({message: "", type: "none"});
  const [curricularActivities, setCurricularActivities] = useState([]);
  const [extracurricularActivities, setExtracurricularActivities] = useState([]);
  const [completenessPercentage, setCompletenessPercentage] = useState(0);
  const [curricularActivity, setCurricularActivity] = useState({
    academic_year: "",
    activity_type: "",
    activity_name: "",
    award_won: "",
    event_level: "",
    event_date: "",
    publisher_name: "",
    publication_venue: "",
    volume_number: "",
    issue_number: "",
    publication_format: "",
    involvement_role: ""
  });
  const [extracurricularActivity, setExtracurricularActivity] = useState({
    academicYear: "",
    activityType: "",
    activityName: "",
    awardWon: "",
    organizingBody: "",
    eventLevel: "",
    eventDate: "",
    publisherName: "",
    publicationVenue: "",
    volumeNumber: "",
    issueNumber: "",
    publicationFormat: "",
    involvementRole: ""
  });
  
  // Form data
  const [formData, setFormData] = useState({
    Student_Name: "",
    Email: "",
    Student_Department: "",
    passing_year: "",
    Contact_Number: "",
    careerType: "" as CareerType | "",
    Placed_Company_Name: "",
    Designation: "",
    package: "",
    Offer_Letter_Link: "",
    Higher_Studies_University_Name: "",
    Higher_Studies_Country: "",
    Higher_Studies_Course_Name: "",
    Startup_Name: ""
  });

  const departments = [
    "Computer Science",
    "Information Technology", 
    "Electronics and Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Chemical Engineering",
    "Aerospace Engineering"
  ];

  const passingYears = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() - 5 + i).toString());

  // Update completeness percentage whenever form data changes
  useEffect(() => {
    const percentage = calculateCompleteness();
    setCompletenessPercentage(percentage);
  }, [formData]);
  
  // Function to handle input changes with real-time completeness updates
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Update completeness percentage in real-time as user types
    const newPercentage = calculateCompleteness();
    setCompletenessPercentage(newPercentage);
  };
  
  // Handle curricular activity input changes
  const handleCurricularInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurricularActivity({
      ...curricularActivity,
      [name]: value,
    });
  };
  
  // Handle curricular activity select changes
  const handleCurricularSelectChange = (name: string, value: string) => {
    setCurricularActivity({
      ...curricularActivity,
      [name]: value,
    });
  };
  
  // Handle extracurricular activity input changes
  const handleExtracurricularInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setExtracurricularActivity({
      ...extracurricularActivity,
      [name]: value,
    });
  };
  
  // Handle extracurricular activity select changes
  const handleExtracurricularSelectChange = (name: string, value: string) => {
    setExtracurricularActivity({
      ...extracurricularActivity,
      [name]: value,
    });
  };

  useEffect(() => {
    fetchProfile();
    if (currentStep === "curricular") {
      fetchCurricularActivities();
    } else if (currentStep === "extracurricular") {
      fetchExtracurricularActivities();
    }
  }, [currentStep]);
  
  // Function to handle navigation between steps
  const handleNavigation = useCallback((nextStep: "basic" | "career" | "curricular" | "extracurricular") => {
    setCurrentStep(nextStep);
  }, []);

  async function fetchProfile() {
    try {
      setLoading(true);
      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const res = await fetch(`/api/student/profile?_t=${timestamp}`, { 
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        if (data.profile) {
          setFormData({
            Student_Name: data.profile.Student_Name || "",
            Email: data.profile.Email || "",
            Student_Department: data.profile.Student_Department || "",
            passing_year: data.profile.passing_year?.toString() || "",
            Contact_Number: data.profile.Contact_Number || "",
            careerType: getCareerType(data.profile),
            Placed_Company_Name: data.profile.Placed_Company_Name || "",
            Designation: data.profile.Designation || "",
            package: data.profile.package?.toString() || "",
            Offer_Letter_Link: data.profile.Offer_Letter_Link || "",
            Higher_Studies_University_Name: data.profile.Higher_Studies_University_Name || "",
            Higher_Studies_Country: data.profile.Higher_Studies_Country || "",
            Higher_Studies_Course_Name: data.profile.Higher_Studies_Course_Name || "",
            Startup_Name: data.profile.Startup_Name || ""
          });
        }
      } else {
        const errorData = await res.json().catch(() => ({ message: "Failed to fetch profile data" }));
        setStatus({
          message: errorData.message || "Failed to fetch profile data",
          type: "error"
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      setStatus({
        message: "Network error while fetching profile data",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchCurricularActivities() {
    try {
      const timestamp = Date.now();
      const res = await fetch(`/api/student/curricular?_t=${timestamp}`, { 
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCurricularActivities(data.activities || []);
      }
    } catch (error) {
      console.error("Error fetching curricular activities:", error);
    }
  }

  async function fetchExtracurricularActivities() {
    try {
      const timestamp = Date.now();
      const res = await fetch(`/api/student/extracurricular?_t=${timestamp}`, { 
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setExtracurricularActivities(data.activities || []);
      }
    } catch (error) {
      console.error("Error fetching extracurricular activities:", error);
    }
  }

  function getCareerType(profile: any): CareerType | "" {
    if (profile.Placed_Company_Name && profile.Placed_Company_Name !== "NA") return "placed";
    if (profile.Higher_Studies_University_Name && profile.Higher_Studies_University_Name !== "NA") return "higher_studies";
    if (profile.Startup_Name && profile.Startup_Name !== "NA") return "startup";
    return "";
  }

  function calculateCompleteness(): number {
    let completed = 0;
    let total = 0;

    // Basic Info fields - real-time calculation
    const basicFields = ['Student_Name', 'Email', 'Student_Department', 'passing_year', 'Contact_Number'];
    basicFields.forEach(field => {
      total++;
      if (formData[field as keyof typeof formData]) completed++;
    });

    // Career fields
    if (formData.careerType) {
      total++;
      completed++;
      
      if (formData.careerType === "placed") {
        const placedFields = ['Placed_Company_Name', 'Designation', 'package'];
        placedFields.forEach(field => {
          total++;
          if (formData[field as keyof typeof formData]) completed++;
        });
      } else if (formData.careerType === "higher_studies") {
        const higherFields = ['Higher_Studies_University_Name', 'Higher_Studies_Country', 'Higher_Studies_Course_Name'];
        higherFields.forEach(field => {
          total++;
          if (formData[field as keyof typeof formData]) completed++;
        });
      } else if (formData.careerType === "startup") {
        total++;
        if (formData.Startup_Name) completed++;
      }
    }

    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

  async function handleSubmit() {
    setSubmitting(true);
    // Clear previous status
    setStatus({message: "", type: "none"});
    
    try {
      // Show real-time feedback that submission is in progress
      setStatus({
        message: "Updating profile...",
        type: "none"
      });
      
      const res = await fetch("/api/student/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          passing_year: parseInt(formData.passing_year),
          package: formData.package ? parseFloat(formData.package) : null,
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        // Success feedback with animation
        setStatus({message: "Profile updated successfully!", type: "success"});
        
        // Recalculate completeness after successful update
        const percentage = calculateCompleteness();
        setCompletenessPercentage(percentage);
        
        await fetchProfile(); // Refresh profile data
      } else {
        setStatus({message: data.error || "Error updating profile", type: "error"});
      }
    } catch (error) {
      setStatus({message: "Error updating profile", type: "error"});
    } finally {
      // Add slight delay before removing submitting state for better UX
      setTimeout(() => {
        setSubmitting(false);
      }, 300);
    }
  }
  
  // Handle curricular activity submission
  const handleCurricularSubmit = async () => {
    setSubmittingCurricular(true);
    setStatus({message: "Adding curricular activity...", type: "none"});

    try {
      const res = await fetch("/api/student/curricular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify(curricularActivity)
      });
      
      const data = await res.json();
      if (res.ok) {
        setStatus({message: "Curricular activity added successfully!", type: "success"});
        
        // Reset form
        setCurricularActivity({
          academic_year: "",
          activity_type: "",
          activity_name: "",
          award_won: "",
          event_level: "",
          event_date: "",
          publisher_name: "",
          publication_venue: "",
          volume_number: "",
          issue_number: "",
          publication_format: "",
          involvement_role: ""
        });
        
        // Refresh activities list
        await fetchCurricularActivities();
      } else {
        setStatus({message: data.error || "Error adding curricular activity", type: "error"});
      }
    } catch (error) {
      setStatus({message: "Error adding curricular activity", type: "error"});
    } finally {
      setTimeout(() => {
        setSubmittingCurricular(false);
      }, 300);
    }
  }; // <<< THIS WAS THE FIX
  
  // Handle extracurricular activity submission
  const handleExtracurricularSubmit = async () => {
    setSubmittingExtracurricular(true);
    setStatus({message: "Adding extracurricular activity...", type: "none"});

    try {
      const res = await fetch("/api/student/extracurricular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify(extracurricularActivity)
      });
      
      const data = await res.json();
      if (res.ok) {
        setStatus({message: "Extracurricular activity added successfully!", type: "success"});
        
        // Reset form
        setExtracurricularActivity({
          academicYear: "",
          activityType: "",
          activityName: "",
          awardWon: "",
          organizingBody: "",
          eventLevel: "",
          eventDate: "",
          publisherName: "",
          publicationVenue: "",
          volumeNumber: "",
          issueNumber: "",
          publicationFormat: "",
          involvementRole: ""
        });
        
        // Refresh activities list
        await fetchExtracurricularActivities();
      } else {
        setStatus({message: data.error || "Error adding extracurricular activity", type: "error"});
      }
    } catch (error) {
      setStatus({message: "Error adding extracurricular activity", type: "error"});
    } finally {
      setTimeout(() => {
        setSubmittingExtracurricular(false);
      }, 300);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const completeness = calculateCompleteness();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Progress Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Student Profile</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Profile Completeness</span>
              <div className="flex items-center gap-2">
                <div className="w-48 bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all duration-500 ease-in-out"
                    style={{ width: `${completenessPercentage}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">{completenessPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Step Navigation */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-4">
              {/* Basic Info Step */}
              <div className="flex flex-col items-center">
                <div className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentStep === "basic" 
                    ? "bg-orange-500 text-white" 
                    : "text-gray-600"
                }`}
                onClick={() => handleNavigation("basic")}>
                  Basic Info
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mt-2 ${
                  currentStep === "basic" 
                    ? "bg-orange-500" 
                    : "bg-green-500"
                }`}>
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Connecting Line */}
              <div className="w-12 h-0.5 bg-blue-200"></div>

              {/* Career Step */}
              <div className="flex flex-col items-center">
                <div className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentStep === "career" 
                    ? "bg-orange-500 text-white" 
                    : "text-gray-600"
                }`}
                onClick={() => setCurrentStep("career")}>
                  Career
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mt-2 ${
                  currentStep === "career" 
                    ? "bg-orange-500" 
                    : "bg-green-500"
                }`}>
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                    <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                  </svg>
                </div>
              </div>

              {/* Connecting Line */}
              <div className="w-12 h-0.5 bg-blue-200"></div>

              {/* Curricular Step */}
              <div className="flex flex-col items-center">
                <div className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentStep === "curricular" 
                    ? "bg-orange-500 text-white" 
                    : "text-gray-600"
                }`}
                onClick={() => setCurrentStep("curricular")}>
                  Curricular
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mt-2 ${
                  currentStep === "curricular" 
                    ? "bg-orange-500" 
                    : "bg-green-500"
                }`}>
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.496 2.132a1 1 0 00-.992 0l-7 4A1 1 0 003 8v7a1 1 0 100 2h14a1 1 0 100-2V8a1 1 0 00.496-1.868l-7-4zM6 9a1 1 0 00-1 1v3a1 1 0 102 0v-3a1 1 0 00-1-1zm3 1a1 1 0 012 0v3a1 1 0 11-2 0v-3zm5-1a1 1 0 00-1 1v3a1 1 0 102 0v-3a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Connecting Line */}
              <div className="w-12 h-0.5 bg-blue-200"></div>

              {/* Extracurricular Step */}
              <div className="flex flex-col items-center">
                <div className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentStep === "extracurricular" 
                    ? "bg-orange-500 text-white" 
                    : "text-gray-600"
                }`}
                onClick={() => setCurrentStep("extracurricular")}>
                  Extracurricular
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mt-2 ${
                  currentStep === "extracurricular" 
                    ? "bg-orange-500" 
                    : "bg-green-500"
                }`}>
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          {/* Logout Button */}
          <div className="absolute top-4 right-4">
            <Button 
              variant="destructive" 
              size="sm"
              onClick={async () => {
                try {
                  const res = await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'include'
                  });
                  if (res.ok) {
                    window.location.href = '/login';
                  }
                } catch (error) {
                  console.error('Logout failed:', error);
                }
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              {currentStep === "basic" ? "Basic Information" : 
               currentStep === "career" ? "Career Information" :
               currentStep === "curricular" ? "Curricular Activities" :
               "Extracurricular Activities"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentStep === "basic" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Student Name</Label>
                  <Input
                    id="name"
                    value={formData.Student_Name}
                    onChange={(e) => setFormData(prev => ({ ...prev, Student_Name: e.target.value }))}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input
                    id="studentId"
                    value={profile?.student_ID || ""}
                    disabled
                    className="bg-gray-100"
                    placeholder="Auto-generated"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Select 
                    value={formData.Student_Department} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, Student_Department: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passingYear">Passing Year</Label>
                  <Select 
                    value={formData.passing_year} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, passing_year: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select passing year" />
                    </SelectTrigger>
                    <SelectContent>
                      {passingYears.map(year => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.Email}
                    onChange={(e) => setFormData(prev => ({ ...prev, Email: e.target.value }))}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Number</Label>
                  <Input
                    id="contact"
                    value={formData.Contact_Number}
                    onChange={(e) => setFormData(prev => ({ ...prev, Contact_Number: e.target.value }))}
                    placeholder="Enter your contact number"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Career Type Selection */}
                <div className="space-y-4">
                  <Label className="text-base font-medium">Career Status</Label>
                  <div className="flex gap-6">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="placed"
                        checked={formData.careerType === "placed"}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData(prev => ({ ...prev, careerType: "placed" }));
                          }
                        }}
                      />
                      <Label htmlFor="placed">Placed</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="higher_studies"
                        checked={formData.careerType === "higher_studies"}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData(prev => ({ ...prev, careerType: "higher_studies" }));
                          }
                        }}
                      />
                      <Label htmlFor="higher_studies">Higher Studies</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="startup"
                        checked={formData.careerType === "startup"}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData(prev => ({ ...prev, careerType: "startup" }));
                          }
                        }}
                      />
                      <Label htmlFor="startup">Startup</Label>
                    </div>
                  </div>
                </div>

                {/* Conditional Fields */}
                {formData.careerType === "placed" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name</Label>
                      <Input
                        id="company"
                        value={formData.Placed_Company_Name}
                        onChange={(e) => setFormData(prev => ({ ...prev, Placed_Company_Name: e.target.value }))}
                        placeholder="Enter company name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="designation">Designation</Label>
                      <Input
                        id="designation"
                        value={formData.Designation}
                        onChange={(e) => setFormData(prev => ({ ...prev, Designation: e.target.value }))}
                        placeholder="Enter your designation"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="package">Package (LPA)</Label>
                      <Input
                        id="package"
                        type="number"
                        value={formData.package}
                        onChange={(e) => setFormData(prev => ({ ...prev, package: e.target.value }))}
                        placeholder="Enter package in LPA"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="offerLetter">Offer Letter (Image URL)</Label>
                      <Input
                        id="offerLetter"
                        value={formData.Offer_Letter_Link}
                        onChange={(e) => setFormData(prev => ({ ...prev, Offer_Letter_Link: e.target.value }))}
                        placeholder="Enter offer letter image URL"
                      />
                    </div>
                  </div>
                )}

                {formData.careerType === "higher_studies" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-green-50 rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="university">University Name</Label>
                      <Input
                        id="university"
                        value={formData.Higher_Studies_University_Name}
                        onChange={(e) => setFormData(prev => ({ ...prev, Higher_Studies_University_Name: e.target.value }))}
                        placeholder="Enter university name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={formData.Higher_Studies_Country}
                        onChange={(e) => setFormData(prev => ({ ...prev, Higher_Studies_Country: e.target.value }))}
                        placeholder="Enter country"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="course">Course Name</Label>
                      <Input
                        id="course"
                        value={formData.Higher_Studies_Course_Name}
                        onChange={(e) => setFormData(prev => ({ ...prev, Higher_Studies_Course_Name: e.target.value }))}
                        placeholder="Enter course name"
                      />
                    </div>
                  </div>
                )}

                {formData.careerType === "startup" && (
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="startupName">Startup Name</Label>
                      <Input
                        id="startupName"
                        value={formData.Startup_Name}
                        onChange={(e) => setFormData(prev => ({ ...prev, Startup_Name: e.target.value }))}
                        placeholder="Enter startup name"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Status Message */}
            {status.type !== "none" && (
              <div className={`p-3 rounded-lg flex items-center gap-2 ${
                status.type === "success" 
                  ? "bg-green-100 text-green-800" 
                  : "bg-red-100 text-red-800"
              }`}>
                {status.type === "success" ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                {status.message}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              {currentStep === "basic" && (
                <Button
                  variant="outline"
                  onClick={() => handleNavigation("career")}
                  disabled={submitting}
                  className="transition-all duration-300"
                >
                  Next: Career
                </Button>
              )}
              
              {currentStep === "career" && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleNavigation("basic")}
                    disabled={submitting}
                    className="transition-all duration-300"
                  >
                    Previous: Basic Info
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleNavigation("curricular")}
                    disabled={submitting}
                    className="transition-all duration-300"
                  >
                    Next: Curricular
                  </Button>
                </div>
              )}
              
              {currentStep === "curricular" && (
                <>
                  <div className="space-y-6 mb-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold mb-3">Curricular Activities</h3>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="event"
                            checked={curricularActivity.activity_type === "Event"}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleCurricularSelectChange("activity_type", "Event");
                              }
                            }}
                          />
                          <Label htmlFor="event">Event</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="publication"
                            checked={curricularActivity.activity_type === "Publication"}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleCurricularSelectChange("activity_type", "Publication");
                              }
                            }}
                          />
                          <Label htmlFor="publication">Publication</Label>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="academic_year">Academic Year</Label>
                        <Select 
                          value={curricularActivity.academic_year} 
                          onValueChange={(value) => handleCurricularSelectChange("academic_year", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select academic year" />
                          </SelectTrigger>
                          <SelectContent>
                            {["2020-21", "2021-22", "2022-23", "2023-24", "2024-25"].map(year => (
                              <SelectItem key={year} value={year}>{year}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="activity_name">Activity Name</Label>
                        <Input
                          id="activity_name"
                          name="activity_name"
                          value={curricularActivity.activity_name}
                          onChange={handleCurricularInputChange}
                          placeholder="Enter activity name"
                        />
                      </div>
                    </div>
                    
                    {/* Conditional Fields */}
                    {curricularActivity.activity_type === "Event" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg">
                        <div className="space-y-2">
                          <Label htmlFor="event_level">Event Level</Label>
                          <Select 
                            value={curricularActivity.event_level} 
                            onValueChange={(value) => handleCurricularSelectChange("event_level", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select event level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="State">State</SelectItem>
                              <SelectItem value="National">National</SelectItem>
                              <SelectItem value="International">International</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="event_date">Event Date</Label>
                          <Input
                            id="event_date"
                            name="event_date"
                            type="date"
                            value={curricularActivity.event_date}
                            onChange={handleCurricularInputChange}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="award_won">Award Won (if any)</Label>
                          <Input
                            id="award_won"
                            name="award_won"
                            value={curricularActivity.award_won}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter award details (if applicable)"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="involvement_role">Involvement Role</Label>
                          <Input
                            id="involvement_role"
                            name="involvement_role"
                            value={curricularActivity.involvement_role}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter your role in this activity"
                          />
                        </div>
                      </div>
                    )}
                    
                    {/* Publication specific fields */}
                    {curricularActivity.activity_type === "Publication" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-green-50 rounded-lg">
                        <div className="space-y-2">
                          <Label htmlFor="publisher_name">Publisher Name</Label>
                          <Input
                            id="publisher_name"
                            name="publisher_name"
                            value={curricularActivity.publisher_name}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter publisher name"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="publication_venue">Publication Venue</Label>
                          <Input
                            id="publication_venue"
                            name="publication_venue"
                            value={curricularActivity.publication_venue}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter publication venue"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="volume_number">Volume Number</Label>
                          <Input
                            id="volume_number"
                            name="volume_number"
                            value={curricularActivity.volume_number}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter volume number"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="issue_number">Issue Number</Label>
                          <Input
                            id="issue_number"
                            name="issue_number"
                            value={curricularActivity.issue_number}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter issue number"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="publication_format">Publication Format</Label>
                          <Select 
                            value={curricularActivity.publication_format} 
                            onValueChange={(value) => handleCurricularSelectChange("publication_format", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Hard Copy">Hard Copy</SelectItem>
                              <SelectItem value="Soft Copy">Soft Copy</SelectItem>
                              <SelectItem value="Online">Online</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="involvement_role">Involvement Role</Label>
                          <Input
                            id="involvement_role"
                            name="involvement_role"
                            value={curricularActivity.involvement_role}
                            onChange={handleCurricularInputChange}
                            placeholder="Enter your role in this activity"
                          />
                        </div>
                      </div>
                    )}
                    
                    <Button 
                      onClick={handleCurricularSubmit}
                      disabled={submittingCurricular}
                      className="mt-4 bg-green-600 hover:bg-green-700 transition-all duration-300"
                    >
                      {submittingCurricular ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Adding Activity...
                        </span>
                      ) : "Add Curricular Activity"}
                    </Button>
                    
                    {status.type !== "none" && (
                      <div className={`flex items-center gap-2 p-3 rounded-md ${status.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {status.type === "success" ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                        <p>{status.message}</p>
                      </div>
                    )}
                    
                    {curricularActivities.length > 0 && (
                      <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-3">Your Curricular Activities</h3>
                        <div className="space-y-3">
                          {curricularActivities.map((activity: any, index: number) => (
                            <div key={index} className="p-3 border rounded-md bg-gray-50">
                              <div className="flex justify-between">
                                <h4 className="font-medium">{activity.activity_name}</h4>
                                <span className="text-sm text-gray-500">{activity.academic_year}</span>
                              </div>
                              <p className="text-sm text-gray-600">{activity.activity_type}</p>
                              {activity.award_won && <p className="text-sm text-green-600">Award: {activity.award_won}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleNavigation("career")}
                      disabled={submitting}
                      className="transition-all duration-300"
                    >
                      Previous: Career
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleNavigation("extracurricular")}
                      disabled={submitting}
                      className="transition-all duration-300"
                    >
                      Next: Extracurricular
                    </Button>
                  </div>
                </>
              )}
              
              {currentStep === "extracurricular" && (
                <>
                  <div className="space-y-6 mb-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Extracurricular Activity Type</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="sports" 
                            checked={extracurricularActivity.activityType === "Sports"}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleExtracurricularSelectChange("activityType", "Sports");
                              }
                            }}
                          />
                          <Label htmlFor="sports">Sports</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="cultural" 
                            checked={extracurricularActivity.activityType === "Cultural"}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleExtracurricularSelectChange("activityType", "Cultural");
                              }
                            }}
                          />
                          <Label htmlFor="cultural">Cultural</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="volunteer" 
                            checked={extracurricularActivity.activityType === "Volunteer"}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleExtracurricularSelectChange("activityType", "Volunteer");
                              }
                            }}
                          />
                          <Label htmlFor="volunteer">Volunteer</Label>
                        </div>
                      </div>
                    </div>
                  
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="academicYear">Academic Year</Label>
                        <Select 
                          value={extracurricularActivity.academicYear} 
                          onValueChange={(value) => handleExtracurricularSelectChange("academicYear", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select academic year" />
                          </SelectTrigger>
                          <SelectContent>
                            {["2020-21", "2021-22", "2022-23", "2023-24", "2024-25"].map(year => (
                              <SelectItem key={year} value={year}>{year}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="activityName">Activity Name</Label>
                        <Input
                          id="activityName"
                          name="activityName"
                          value={extracurricularActivity.activityName}
                          onChange={handleExtracurricularInputChange}
                          placeholder="Enter activity name"
                        />
                      </div>
                    </div>
                    
                    {/* Status message */}
                    {status.type !== "none" && (
                      <div className={`flex items-center p-4 mb-4 rounded-lg ${status.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {status.type === "success" ? <CheckCircle2 className="h-5 w-5 mr-2" /> : <AlertCircle className="h-5 w-5 mr-2" />}
                        <span>{status.message}</span>
                      </div>
                    )}
                    
                    {/* Display added extracurricular activities */}
                    {extracurricularActivities.length > 0 && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-lg font-semibold">Added Extracurricular Activities</h3>
                        <div className="grid grid-cols-1 gap-3">
                          {extracurricularActivities.map((activity, index) => (
                            <div key={index} className="p-4 border rounded-lg bg-gray-50">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                <div><span className="font-medium">Activity:</span> {activity.activityName}</div>
                                <div><span className="font-medium">Year:</span> {activity.academicYear}</div>
                                <div><span className="font-medium">Type:</span> {activity.activityType}</div>
                                <div><span className="font-medium">Award:</span> {activity.awardWon || "None"}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex justify-between">
                      <Button
                        variant="outline"
                        onClick={() => handleNavigation("curricular")}
                        disabled={submitting}
                        className="transition-all duration-300"
                      >
                        Previous: Curricular
                      </Button>
                      
                      <Button
  onClick={handleSubmit} // Corrected to use the existing function
  disabled={submitting}
  className="bg-primary hover:bg-primary/90"
>
                        {submitting ? (
                          <span className="flex items-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting...
                          </span>
                        ) : "Submit Profile"}
                      </Button>
                    </div>
                  </div>
                </>
              )}
              {currentStep === "extracurricular" && (
                <Button
                  variant="outline"
                  onClick={() => handleNavigation("curricular")}
                  disabled={submitting}
                  className="transition-all duration-300"
                >
                  Previous: Curricular
                </Button>
              )}
              
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 transition-all duration-300"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : "Submit Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}