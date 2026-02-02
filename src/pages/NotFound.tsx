import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      <div className="text-9xl font-black text-white/5 select-none">404</div>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">Lost in space?</h1>
        <p className="text-gray-400 mb-8 max-w-md text-center">
          The page you are looking for has been moved, removed, or never existed.
        </p>
        <Link
          to="/"
          className="px-8 py-3 rounded-full bg-white text-black font-bold hover:bg-gray-200 transition"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
