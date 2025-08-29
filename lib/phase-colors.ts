export const phaseColors = {
  Awareness: {
    text: "text-blue-700",
    border: "border-blue-500",
    ring: "ring-blue-500/20",
    bg: "bg-blue-50",
  },
  Desire: {
    text: "text-green-700",
    border: "border-green-500",
    ring: "ring-green-500/20",
    bg: "bg-green-50",
  },
  Action: {
    text: "text-cyan-700",
    border: "border-cyan-500",
    ring: "ring-cyan-500/20",
    bg: "bg-cyan-50",
  },
  Perseverance: {
    text: "text-purple-700",
    border: "border-purple-500",
    ring: "ring-purple-500/20",
    bg: "bg-purple-50",
  },
  Transformation: {
    text: "text-amber-700",
    border: "border-amber-500",
    ring: "ring-amber-500/20",
    bg: "bg-amber-50",
  },
}

export type ChangePhase = keyof typeof phaseColors

export function getPhaseColor(phase: ChangePhase) {
  return (
    phaseColors[phase] || {
      text: "text-gray-700",
      border: "border-gray-500",
      ring: "ring-gray-500/20",
      bg: "bg-gray-50",
    }
  )
}
