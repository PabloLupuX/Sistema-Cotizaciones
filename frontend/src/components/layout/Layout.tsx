import type { ReactNode } from "react";
import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import { usePresence } from "@/hooks/usePresence";

function Layout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}) {
    usePresence();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">


      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
        />
      )}

      <main
        className={`relative z-10 min-h-screen transition-all duration-300 ease-in-out ${
          sidebarOpen ? "lg:pl-72" : "lg:pl-0"
        }`}
      >
        <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-4 py-5 sm:px-6 lg:px-8">
         <Topbar
  sidebarOpen={sidebarOpen}
  onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
  title={title}
  subtitle={subtitle}
/>

          <section className="flex-1">{children}</section>

          <Footer />
        </div>
      </main>
    </div>
  );
}

export default Layout;