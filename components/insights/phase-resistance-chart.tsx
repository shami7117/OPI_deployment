"use client"

import { useState, useEffect } from "react"
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { X, Search } from 'lucide-react'
import { cn } from "@/lib/utils"

// Sample data for the chart with more controlled distribution
const generateUserData = () => {
  // Create data for multiple users across phases
  const phases = ["A", "D", "A", "P", "T"]
  const userData = []

  // Ensure each phase has at least 3 data points
  phases.forEach((phase, phaseIndex) => {
    // Number of users per phase (3-5)
    const usersInPhase = 3 + Math.floor(Math.random() * 3)

    for (let i = 1; i <= usersInPhase; i++) {
      const userId = userData.length + 1

      // Base resistance increases with phase
      const baseResistance = 15 + phaseIndex * 15
      // Add randomness (-15 to +15)
      const resistance = Math.min(100, Math.max(10, baseResistance + (Math.random() * 30 - 15)))

      userData.push({
        id: userId,
        name: `User ${userId}`,
        phase: phase,
        resistance: Math.round(resistance),
        x: phaseIndex + 1, // x-coordinate (1-5 for phases A-E)
        y: resistance, // y-coordinate (resistance value)
      })
    }
  })

  return userData
}

// Calculate average resistance per phase
const calculateAverages = (userData) => {
  const phases = ["A", "D", "A", "P", "T"]
  return phases.map((phase, index) => {
    const usersInPhase = userData.filter((user) => user.phase === phase)
    const avgResistance =
      usersInPhase.length > 0 ? usersInPhase.reduce((sum, user) => sum + user.resistance, 0) / usersInPhase.length : 0

    return {
      phase,
      x: index + 1,
      avgResistance: Math.round(avgResistance),
    }
  })
}

// Generate distribution data for the cloud
const generateDistributionData = (userData) => {
  const phases = ["A", "D", "A", "P", "T"]

  return phases.map((phase, index) => {
    const usersInPhase = userData.filter((user) => user.phase === phase)

    if (usersInPhase.length === 0) return { phase, x: index + 1, lower: 0, upper: 0 }

    // Sort by resistance
    usersInPhase.sort((a, b) => a.resistance - b.resistance)

    // Get lower bound (10th percentile) and upper bound (90th percentile)
    // Add some padding to make the cloud more visible
    const lowerIndex = Math.floor(usersInPhase.length * 0.1)
    const upperIndex = Math.floor(usersInPhase.length * 0.9)

    // Ensure there's a good spread between lower and upper bounds
    const lower = Math.max(0, usersInPhase[lowerIndex]?.resistance - 15 || 0)
    const upper = Math.min(100, usersInPhase[upperIndex]?.resistance + 15 || 0)

    return {
      phase,
      x: index + 1,
      lower,
      upper,
    }
  })
}

// Custom scatter point component to handle click events
const CustomScatterPoint = (props) => {
  const { cx, cy, payload, onSelect } = props

  return (
    <circle
      cx={cx}
      cy={cy}
      r={6}
      fill="#3b82f6"
      stroke="#ffffff"
      strokeWidth={2}
      style={{ cursor: "pointer" }}
      onClick={() => onSelect(payload)}
    />
  )
}

export default function PhaseResistanceChart() {
  const [allUserData] = useState(generateUserData())
  const [userData, setUserData] = useState(allUserData)
  const [averageData, setAverageData] = useState(calculateAverages(allUserData))
  const [distributionData, setDistributionData] = useState(generateDistributionData(allUserData))
  const [selectedUser, setSelectedUser] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Combine the data for the area chart (cloud)
  const cloudData = distributionData.map((item, index) => ({
    x: item.x,
    upper: item.upper,
    lower: item.lower,
    phase: item.phase,
  }))

  // Handle user point selection
  const handleSelectUser = (user) => {
    setSelectedUser(user)
  }

  // Clear selected user
  const clearSelectedUser = () => {
    setSelectedUser(null)
  }

  // Clear search
  const clearSearch = () => {
    setSearchQuery("")
  }

  // Update data when search changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      // If search is empty, show all data
      setUserData(allUserData)
      setAverageData(calculateAverages(allUserData))
      setDistributionData(generateDistributionData(allUserData))
      return
    }

    // Filter users based on search query (case insensitive)
    const query = searchQuery.toLowerCase()
    const filteredUsers = allUserData.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        `phase ${user.phase}`.toLowerCase().includes(query) ||
        `${user.resistance}`.includes(query),
    )

    setUserData(filteredUsers)
    setAverageData(calculateAverages(filteredUsers))
    setDistributionData(generateDistributionData(filteredUsers))

    // Clear selected user if it's not in the filtered results
    if (selectedUser && !filteredUsers.some((user) => user.id === selectedUser.id)) {
      setSelectedUser(null)
    }
  }, [searchQuery, allUserData, selectedUser])

  return (
    <Card className="mb-6 border-0 shadow-none">
      <CardHeader className="pb-3 px-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <CardTitle>Heat-map Analysis</CardTitle>
            <p className="text-sm text-muted-foreground">January - June 2024</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {selectedUser && (
              <Badge
                variant="outline"
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 border-blue-300"
              >
                <span>
                  <strong>{selectedUser.name}</strong> - Phase {selectedUser.phase} - Resistance:{" "}
                  {selectedUser.resistance}%
                </span>
                <button
                  onClick={clearSelectedUser}
                  className="h-4 w-4 rounded-full hover:bg-blue-100 inline-flex items-center justify-center"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <div className="relative w-full sm:w-auto max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search users..."
                className="pl-8 pr-8 h-9 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0">
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
              <XAxis
                dataKey="x"
                type="number"
                domain={[0.5, 5.5]}
                tickCount={5}
                ticks={[1, 2, 3, 4, 5]}
                tickFormatter={(value) => {
                  const phases = ["A", "D", "A", "P", "T"]
                  return phases[value - 1] || ""
                }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="y"
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                tickLine={false}
                axisLine={false}
                reversed={true} // This makes the chart go downwards
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload

                    if (data.name) {
                      return (
                        <div className={cn("rounded-md border bg-background p-2 shadow-md", "text-sm")}>
                          <p className="font-medium">{data.name}</p>
                          <p>{`Phase: ${data.phase}`}</p>
                          <p>{`Resistance: ${data.resistance}%`}</p>
                          <p className="text-xs text-muted-foreground mt-1">Click to select</p>
                        </div>
                      )
                    }

                    if (data.avgResistance) {
                      return (
                        <div className={cn("rounded-md border bg-background p-2 shadow-md", "text-sm")}>
                          <p className="font-medium">{`Phase ${data.phase}`}</p>
                          <p>{`Average Resistance: ${data.avgResistance}%`}</p>
                        </div>
                      )
                    }
                  }
                  return null
                }}
              />

              {/* Distribution cloud - rendered first so it's behind other elements */}
              <defs>
                <linearGradient id="colorCloud" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#93c5fd" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#93c5fd" stopOpacity={0.2} />
                </linearGradient>
              </defs>

              {/* Render the cloud as a single area between upper and lower bounds */}
              <Area
                type="monotone"
                dataKey="upper"
                data={cloudData}
                stroke="#93c5fd"
                strokeWidth={1}
                fillOpacity={1}
                fill="url(#colorCloud)"
                activeDot={false}
              />
              <Area
                type="monotone"
                dataKey="lower"
                data={cloudData}
                stroke="#93c5fd"
                strokeWidth={1}
                fill="#ffffff"
                fillOpacity={1}
                activeDot={false}
              />

              {/* Trend line (average) */}
              <Line
                type="monotone"
                dataKey="avgResistance"
                data={averageData}
                stroke="#000000"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />

              {/* Individual user data points - rendered last so they're on top */}
              <Scatter
                name="Users"
                data={userData}
                fill="#3b82f6"
                shape={(props) => <CustomScatterPoint {...props} onSelect={handleSelectUser} />}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
