import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="l-footer">
      <div className="l-footer__inner">
        <div className="l-footer__top">
          <Link href="/" className="l-footer__logo">
            <Image
              src="/images/logo_wh.svg"
              alt="NS PRODUCE"
              width={120}
              height={40}
            />
          </Link>
          <ul className="l-footer__list">
            <li>
              <Link href="/about" className="l-footer__link">
                About
              </Link>
            </li>
            <li>
              <Link href="/works" className="l-footer__link">
                Works
              </Link>
            </li>
            <li>
              <Link href="/contact" className="l-footer__link">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <p className="l-footer__copyright">
          &copy; 2026 NSproduce. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
