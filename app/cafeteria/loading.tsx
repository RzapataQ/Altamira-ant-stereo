export default function CafeteriaLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#9c4eb3] via-[#40c0dd] to-[#3dc9a1] flex items-center justify-center">
      <div className="text-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Cargando cafetería...</p>
      </div>
    </div>
  )
}
