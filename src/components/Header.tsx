import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="l-header">
      <div className="l-header__inner">
        <Link href="/" className="l-header__logo">
          <Image
            src="/images/logo.svg"
            alt="NSproduce｜WEB制作・CMS構築"
            width={120}
            height={40}
            priority
          />
        </Link>
        <nav className="l-header__nav">
          <ul className="l-header__list">
            <li className="l-header__item">
              <Link href="/about" className="l-header__link">
                About
              </Link>
            </li>
            <li className="l-header__item">
              <Link href="/works" className="l-header__link">
                Works
              </Link>
            </li>
            <li className="l-header__item">
              <Link href="/contact" className="l-header__link">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
