export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
        </div>
        <h2 className="text-xl font-semibold text-slate-700">Loading...</h2>
        <p className="text-slate-600 mt-2">Setting up your exam tracker</p>
      </div>
    </div>
  );
}
