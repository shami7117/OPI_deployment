"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { cn } from "@/lib/utils"
import ChangeManagerAdvice from "./change-manager-advice"

// Sample user data - expanded to demonstrate pagination
const users = [
  {
    id: "1",
    name: "Alex Johnson",
    phase: "A", // Awareness
    lastFeedback: "Needs to improve communication skills and project planning.",
    feedbackDate: "2023-05-15",
    profileUrl: "/users/alex-johnson",
    avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    id: "2",
    name: "Sarah Williams",
    phase: "A", // Action
    lastFeedback: "Great progress on technical skills. Leadership potential identified.",
    feedbackDate: "2023-06-02",
    profileUrl: "/users/sarah-williams",
    avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    isAction: true, // Flag to distinguish between Awareness and Action
  },
  {
    id: "3",
    name: "Michael Brown",
    phase: "D", // Desire
    lastFeedback: "Showing improvement in code quality. Continue focusing on test coverage.",
    feedbackDate: "2023-05-28",
    profileUrl: "/users/michael-brown",
    avatarUrl: "https://randomuser.me/api/portraits/men/46.jpg",
  },
  {
    id: "4",
    name: "Emily Davis",
    phase: "T", // Transformation
    lastFeedback: "Exceptional performance across all areas. Ready for senior position.",
    feedbackDate: "2023-06-10",
    profileUrl: "/users/emily-davis",
    avatarUrl: "https://randomuser.me/api/portraits/women/17.jpg",
  },
  {
    id: "5",
    name: "David Wilson",
    phase: "P", // Perseverance
    lastFeedback: "Strong technical and leadership skills. Needs to delegate more effectively.",
    feedbackDate: "2023-05-20",
    profileUrl: "/users/david-wilson",
    avatarUrl: "https://randomuser.me/api/portraits/men/29.jpg",
  },
  {
    id: "6",
    name: "Jessica Martinez",
    phase: "A", // Awareness
    lastFeedback: "Just started. Initial assessment shows strong analytical skills.",
    feedbackDate: "2023-06-05",
    profileUrl: "/users/jessica-martinez",
    avatarUrl: "https://randomuser.me/api/portraits/women/63.jpg",
  },
  {
    id: "7",
    name: "Robert Taylor",
    phase: "A", // Action
    lastFeedback: "Consistent performer. Excellent team player with good technical skills.",
    feedbackDate: "2023-05-25",
    profileUrl: "/users/robert-taylor",
    avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg",
    isAction: true, // Flag to distinguish between Awareness and Action
  },
  {
    id: "8",
    name: "Lisa Anderson",
    phase: "D", // Desire
    lastFeedback: "Shows great attention to detail. Needs to work on meeting deadlines.",
    feedbackDate: "2023-06-08",
    profileUrl: "/users/lisa-anderson",
    avatarUrl: "https://randomuser.me/api/portraits/women/28.jpg",
  },
  {
    id: "9",
    name: "James Wilson",
    phase: "P", // Perseverance
    lastFeedback: "Excellent problem-solving skills. Becoming a valuable team leader.",
    feedbackDate: "2023-05-18",
    profileUrl: "/users/james-wilson",
    avatarUrl: "https://randomuser.me/api/portraits/men/54.jpg",
  },
  {
    id: "10",
    name: "Patricia Moore",
    phase: "A", // Awareness
    lastFeedback: "New hire with promising skills. Needs mentoring on company processes.",
    feedbackDate: "2023-06-01",
    profileUrl: "/users/patricia-moore",
    avatarUrl: "https://randomuser.me/api/portraits/women/35.jpg",
  },
  {
    id: "11",
    name: "Thomas Jackson",
    phase: "A", // Action
    lastFeedback: "Consistently delivers high-quality work. Ready for more responsibility.",
    feedbackDate: "2023-05-30",
    profileUrl: "/users/thomas-jackson",
    avatarUrl: "https://randomuser.me/api/portraits/men/23.jpg",
    isAction: true, // Flag to distinguish between Awareness and Action
  },
  {
    id: "12",
    name: "Jennifer White",
    phase: "T", // Transformation
    lastFeedback: "Outstanding performance in all areas. Recommend for promotion.",
    feedbackDate: "2023-06-12",
    profileUrl: "/users/jennifer-white",
    avatarUrl: "https://randomuser.me/api/portraits/women/12.jpg",
  },
]

// Function to get phase name
function getPhaseName(user) {
  if (user.phase === "A") {
    return user.isAction ? "Action" : "Awareness"
  }

  const phaseNames = {
    D: "Desire",
    P: "Perseverance",
    T: "Transformation",
  }

  return phaseNames[user.phase] || `Phase ${user.phase}`
}

// Function to get phase color
function getPhaseColor(phase, isAction = false) {
  if (phase === "A" && isAction) {
    // Action phase (different from Awareness)
    return {
      text: "text-cyan-700",
      border: "border-cyan-500",
      ring: "ring-cyan-500/20",
      bg: "bg-cyan-50",
    }
  }

  switch (phase) {
    case "A": // Awareness
      return {
        text: "text-blue-700",
        border: "border-blue-500",
        ring: "ring-blue-500/20",
        bg: "bg-blue-50",
      }
    case "D": // Desire
      return {
        text: "text-green-700",
        border: "border-green-500",
        ring: "ring-green-500/20",
        bg: "bg-green-50",
      }
    case "P": // Perseverance
      return {
        text: "text-purple-700",
        border: "border-purple-500",
        ring: "ring-purple-500/20",
        bg: "bg-purple-50",
      }
    case "T": // Transformation
      return {
        text: "text-amber-700",
        border: "border-amber-500",
        ring: "ring-amber-500/20",
        bg: "bg-amber-50",
      }
    default:
      return {
        text: "text-gray-700",
        border: "border-gray-500",
        ring: "ring-gray-500/20",
        bg: "bg-gray-50",
      }
  }
}

// Format date function
function formatDate(dateString) {
  const options = { year: "numeric", month: "short", day: "numeric" }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

export default function UserPhasesTable() {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const itemsPerPage = 5

  // Filter users based on search query
  const filteredUsers = users.filter((user) => {
    const phaseName = getPhaseName(user)
    return (
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phase.toLowerCase().includes(searchQuery.toLowerCase()) ||
      phaseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastFeedback.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  // Get current items
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem)

  // Change page
  const goToPage = (pageNumber) => {
    setCurrentPage(Math.max(1, Math.min(pageNumber, totalPages)))
  }

  return (
    <div className="container mx-auto py-10">
      {/* Add the Change Manager Advice component */}
      <ChangeManagerAdvice />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold">Team Members Progress</h2>
        <div className="relative w-full sm:w-auto max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by name, phase or feedback..."
            className="pl-8 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Avatar</TableHead>
              <TableHead>Person</TableHead>
              <TableHead className="w-[180px]">Phase</TableHead>
              <TableHead className="max-w-[500px]">Last Feedback</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.length > 0 ? (
              currentItems.map((user) => {
                const phaseStyles = getPhaseColor(user.phase, user.isAction)
                const phaseName = getPhaseName(user)
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Link href={user.profileUrl}>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatarUrl || "/placeholder.svg"} alt={user.name} />
                          <AvatarFallback>
                            {user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={user.profileUrl} className="font-medium hover:underline">
                        {user.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium border px-3 py-1",
                          phaseStyles.border,
                          phaseStyles.text,
                          phaseStyles.bg,
                          "ring-1",
                          phaseStyles.ring,
                        )}
                      >
                        {phaseName}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[500px]">
                      <div className="flex flex-col gap-1">
                        <p className="text-sm line-clamp-2">{user.lastFeedback}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last Feedback: {formatDate(user.feedbackDate)}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {filteredUsers.length > 0 ? (
            <>
              Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{" "}
              <span className="font-medium">{Math.min(indexOfLastItem, filteredUsers.length)}</span> of{" "}
              <span className="font-medium">{filteredUsers.length}</span> entries
            </>
          ) : (
            "No results found"
          )}
        </div>
        {filteredUsers.length > 0 && (
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={() => goToPage(1)} disabled={currentPage === 1}>
              <ChevronsLeft className="h-4 w-4" />
              <span className="sr-only">First page</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous page</span>
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  onClick={() => goToPage(page)}
                  className="h-8 w-8"
                >
                  {page}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Next page</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
            >
              <ChevronsRight className="h-4 w-4" />
              <span className="sr-only">Last page</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
