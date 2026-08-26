import React from 'react';

export default function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center">
              <div className="h-10 w-10 bg-slate-800 rounded-xl"></div>
              <div className="h-5 w-20 bg-slate-800 rounded-full"></div>
            </div>
            <div className="h-4 w-32 bg-slate-800 rounded mt-4"></div>
            <div className="h-8 w-24 bg-slate-800 rounded"></div>
            <div className="h-3 w-40 bg-slate-800/60 rounded"></div>
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <div className="h-5 w-48 bg-slate-800 rounded"></div>
              <div className="h-4 w-20 bg-slate-800 rounded"></div>
            </div>
            <div className="h-64 bg-slate-900/80 rounded-xl"></div>
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="h-6 w-48 bg-slate-800 rounded"></div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-900/60 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
