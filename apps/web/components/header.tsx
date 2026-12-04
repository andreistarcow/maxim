import Link from "next/link";
export function Header({ name = "Maxim Presnov" }: { name?: string }) {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label={`${name}, home`}>
        <span className="monogram" aria-hidden="true">
          mp
        </span>
        <span>
          {name}
          <span className="header-role">Independent graphic designer</span>
        </span>
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link className="contact-nav" href="/#contact">
          Let’s talk <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}
