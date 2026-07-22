"use client";

import Link from "next/link";
import Image from "next/image";

import "@/styles/footer.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container container-custom">
        <div className="footer-left">
          <Link
            href="/dashboard"
            className="footer-logo"
          >
            <Image
              src="/images/persone-logo.png"
              alt="Persone"
              width={165}
              height={55}
              priority
            />
          </Link>

          <p>
            © {year} Persone. All Rights
            Reserved.
          </p>
        </div>

        <div className="footer-right">
          <Link href="/privacy-policy">
            Privacy Policy
          </Link>

          <Link href="/security">
            Security
          </Link>

          <Link href="/terms-and-conditions">
            Terms & Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}