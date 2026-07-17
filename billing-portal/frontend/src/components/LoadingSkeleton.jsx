const LoadingSkeleton = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="space-y-3 w-64">
      <div className="skeleton h-4 w-3/4 mx-auto" />
      <div className="skeleton h-4 w-1/2 mx-auto" />
      <div className="skeleton h-4 w-2/3 mx-auto" />
    </div>
  </div>
);

export default LoadingSkeleton;
