"use client"

import { Search, GraduationCap, LogOut } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

interface DashboardHeaderProps {
  onSearchChange?: (search: string) => void
  activeTab?: string
  onTabChange?: (tab: string) => void
}

export function DashboardHeader({ 
  onSearchChange, 
  activeTab = "career", 
  onTabChange 
}: DashboardHeaderProps) {
  const [searchValue, setSearchValue] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearchChange) {
        onSearchChange(searchValue)
      }
    }, 300) // 300ms debounce

    return () => clearTimeout(timer)
  }, [searchValue, onSearchChange])

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">VCET EduTrack</h1>
            <p className="text-sm text-muted-foreground">Track student outcomes and career paths</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name..."
              className="pl-10 w-80"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <Button 
            variant="destructive" 
            size="sm"
            className="flex items-center gap-1"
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
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>
      
      <div className="flex mt-4 border-b">
        <button 
          className={`px-4 py-2 font-medium ${activeTab === 'career' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground'}`}
          onClick={() => onTabChange && onTabChange('career')}
        >
          Student Career
        </button>
        <button 
          className={`px-4 py-2 font-medium ${activeTab === 'activities' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground'}`}
          onClick={() => onTabChange && onTabChange('activities')}
        >
          Student Activities
        </button>
      </div>
    </header>
  )
}
