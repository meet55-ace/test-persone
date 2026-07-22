import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-layout">
      <Header />

      <main className="dashboard-main">
        {children}
      </main>

      <Footer />
    </div>
  );
}