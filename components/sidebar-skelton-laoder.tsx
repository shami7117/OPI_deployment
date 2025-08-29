import React from 'react';

// Skeleton component for reusable skeleton elements
const Skeleton = ({ className = "", ...props }) => (
  <div
    className={`animate-pulse bg-muted rounded-md ${className}`}
    {...props}
  />
);

// AppSidebar Skeleton Loader
export const AppSidebarSkeleton = () => {
  return (
    <div className="flex h-full w-64 flex-col bg-sidebar border-r">
      {/* Sidebar Header Skeleton */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4 py-2 border-b">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
        <Skeleton className="h-4 w-4" />
      </div>

      {/* Sidebar Content Skeleton */}
      <div className="flex-1 overflow-auto py-4">
        {/* Navigation Groups */}
        {[1, 2, 3, 4].map((groupIndex) => (
          <div key={groupIndex} className="px-3 mb-6">
            {/* Group Label */}
            <Skeleton className="h-4 w-32 mb-3" />
            
            {/* Navigation Items */}
            <div className="space-y-2">
              {[1, 2, 3].map((itemIndex) => (
                <div key={itemIndex} className="flex items-center gap-3 px-3 py-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer Skeleton */}
      <div className="shrink-0 border-t p-4">
        {/* User Section */}
        <div className="flex items-center gap-3 mb-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        
        {/* Theme Toggle */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
};