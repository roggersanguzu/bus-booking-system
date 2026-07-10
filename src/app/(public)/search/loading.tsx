export default function Loading() {
  return (
    <div class="flex items-center justify-center min-h-screen bg-gray-50">
      <div class="flex flex-col items-center space-y-4">
        <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p class="text-gray-600 font-medium">Loading bus booking system...</p>
      </div>
    </div>
  );
}
