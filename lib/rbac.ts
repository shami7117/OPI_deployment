// lib/rbac.ts
import { Role } from '@prisma/client'

/**
 * Check if user has super admin privileges
 * Super admins can perform any action across the platform
 */
export function isSuper(role: Role): boolean {
  return role === 'OWNER' || role === 'ADMIN'
}

/**
 * Check if user has manager level privileges
 * Managers can manage their assigned projects/streams and employees
 */
export function isManager(role: Role): boolean {
  return role === 'MANAGER' || isSuper(role)
}

/**
 * Check if user has employee level privileges (base level)
 * All users have at least employee privileges
 */
export function isEmployee(role: Role): boolean {
  return ['EMPLOYEE', 'MANAGER', 'ADMIN', 'OWNER'].includes(role)
}

/**
 * Check if user can manage other users
 * Only admins and owners can manage user accounts
 */
export function canManageUsers(role: Role): boolean {
  return isSuper(role)
}

/**
 * Check if user can manage projects
 * Managers can manage their assigned projects, admins/owners can manage all
 */
export function canManageProjects(role: Role): boolean {
  return isManager(role)
}

/**
 * Check if user can manage streams
 * Similar to projects - managers can manage their assigned streams
 */
export function canManageStreams(role: Role): boolean {
  return isManager(role)
}

/**
 * Check if user can invite other users to the company
 * Only managers and above can send invitations
 */
export function canInviteUsers(role: Role): boolean {
  return isManager(role)
}

/**
 * Check if user can view company analytics/reports
 * Only managers and above can access analytics
 */
export function canViewAnalytics(role: Role): boolean {
  return isManager(role)
}

/**
 * Check if user can manage company settings
 * Only super admins can modify company-wide settings
 */
export function canManageCompanySettings(role: Role): boolean {
  return isSuper(role)
}

/**
 * Check if user can delete critical resources (projects, streams, users)
 * Only super admins can perform destructive operations
 */
export function canDeleteResources(role: Role): boolean {
  return isSuper(role)
}

/**
 * Get role hierarchy level (higher number = more privileges)
 */
export function getRoleLevel(role: Role): number {
  switch (role) {
    case 'EMPLOYEE': return 1
    case 'MANAGER': return 2
    case 'ADMIN': return 3
    case 'OWNER': return 4
    default: return 0
  }
}

/**
 * Check if user has higher or equal role level than another user
 */
export function hasHigherOrEqualRole(userRole: Role, targetRole: Role): boolean {
  return getRoleLevel(userRole) >= getRoleLevel(targetRole)
}

/**
 * Get permissions object for a given role
 */
export function getPermissions(role: Role) {
  return {
    isSuper: isSuper(role),
    isManager: isManager(role),
    isEmployee: isEmployee(role),
    canManageUsers: canManageUsers(role),
    canManageProjects: canManageProjects(role),
    canManageStreams: canManageStreams(role),
    canInviteUsers: canInviteUsers(role),
    canViewAnalytics: canViewAnalytics(role),
    canManageCompanySettings: canManageCompanySettings(role),
    canDeleteResources: canDeleteResources(role),
    roleLevel: getRoleLevel(role)
  }
}