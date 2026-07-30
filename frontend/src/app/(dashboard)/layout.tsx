import Footer from "@/components/layout/Footer";
import HeaderWrapper from "@/components/layout/HeaderWrapper";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-layout">
      <HeaderWrapper />

      <main className="dashboard-main">
        {children}
      </main>

      <Footer />
    </div>
  );
}