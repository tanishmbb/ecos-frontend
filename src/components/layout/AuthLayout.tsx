import { Outlet } from "react-router-dom";
import Footer from "@components/home/Footer";

export default function AuthLayout() {
  return (
    <div className="bg-black min-h-screen flex flex-col">
      <main className="flex-1 relative flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-purple-600/20 rounded-full blur-[80px] sm:blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-blue-600/20 rounded-full blur-[80px] sm:blur-[100px] animate-pulse delay-1000" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
        </div>

        <div className="relative z-10 w-full max-w-sm sm:max-w-md lg:max-w-lg flex justify-center">
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
}
