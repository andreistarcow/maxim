import Link from "next/link";
import type { Profile } from "@/lib/types";
export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer id="contact" className="contact-section">
      <div className="contact-top">
        <h2 data-reveal>
          Let’s make
          <br />
          something.
        </h2>
        <div className="contact-copy" data-reveal>
          <p>Good work starts with a conversation.</p>
          {profile.email ? (
            <a className="contact-link" href={`mailto:${profile.email}`}>
              Let’s make it happen <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <p className="contact-pending">Contact details coming soon.</p>
          )}
          {profile.availability && (
            <p className="availability">{profile.availability}</p>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <div>
          {profile.behance && (
            <a href={profile.behance} target="_blank" rel="noreferrer">
              Behance ↗
            </a>
          )}
          {profile.dribbble && (
            <a href={profile.dribbble} target="_blank" rel="noreferrer">
              Dribbble ↗
            </a>
          )}
          <Link href="/admin">Studio login</Link>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
