"use client";
import "@/styles/footer.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container container-custom">

        <div className="footer-center">

          <p>
            © {year} Persone. All Rights
            Reserved.
          </p>
        </div>


      </div>
    </footer>
  );
}