import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import MobileNav from "@/components/MobileNav";
import FloatingCompose from "@/components/FloatingCompose";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex w-full max-w-[1280px]">
        <Sidebar />
        <main className="flex-1 min-w-0 max-w-[600px] pb-[4.5rem] md:pb-0 glass border-x border-white/10">
          {children}
        </main>
        <RightSidebar />
      </div>
      <FloatingCompose />
      <MobileNav />
    </div>
  );
}
