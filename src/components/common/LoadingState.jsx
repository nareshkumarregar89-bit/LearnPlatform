import React from 'react';

export const LoadingState = ({ message = 'Loading study materials...', className = '' }) => {
  return (
    <div className={`py-16 flex flex-col items-center justify-center space-y-3 ${className}`}>
      <div className="w-8 h-8 border-3 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
      <p className="text-xs font-medium text-slate-500">{message}</p>
    </div>
  );
};

export const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4 animate-pulse">
      <div className="h-40 bg-slate-100 rounded-lg w-full" />
      <div className="space-y-2">
        <div className="h-4 bg-slate-100 rounded w-1/3" />
        <div className="h-5 bg-slate-100 rounded w-3/4" />
        <div className="h-3 bg-slate-100 rounded w-full" />
      </div>
      <div className="pt-2 flex justify-between items-center">
        <div className="h-5 bg-slate-100 rounded w-16" />
        <div className="h-8 bg-slate-100 rounded w-24" />
      </div>
    </div>
  );
};

export default LoadingState;
