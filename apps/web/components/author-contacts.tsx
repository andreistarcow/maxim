import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";

const directLinks = [
  { label: "Telegram", href: "https://t.me/mksmprsnv", icon: "telegram" },
  { label: "Instagram", href: "https://instagram.com/presnov.maxim/", icon: "instagram" },
];

const portfolioLinks = [
  { label: "Kwork", href: "https://kwork.ru/user/maksimaksim", icon: "kwork1" },
  {
    label: "Freelancer",
    href: "https://web.archive.org/web/20220403045211/https://www.freelancer.com/u/maksimflash",
    icon: "freelancer",
    archived: true,
  },
  { label: "FL.ru", href: "https://www.fl.ru/users/deadartist/portfolio/", icon: "fl" },
];

type Contact = {
  label: string;
  href: string;
  icon: string;
  archived?: boolean;
  email?: boolean;
};

function ContactLink({ contact, prominent = false }: { contact: Contact; prominent?: boolean }) {
  const t = useTranslations();
  return (
    <a
      className={prominent ? "author-contact author-contact--primary" : "author-contact"}
      href={contact.href}
      target={contact.email ? undefined : "_blank"}
      rel={contact.email ? undefined : "noreferrer"}
    >
      <span
        aria-hidden="true"
        className="author-contact-icon"
        style={{ "--contact-icon": `url("${sitePath(`/contacts/${contact.icon}.svg`)}")` } as CSSProperties}
      />
      <span className="author-contact-label">
        {contact.label}
        {contact.archived && <small className="author-contact-archive">{t("contactArchive")}</small>}
      </span>
      {prominent && <span className="author-contact-arrow" aria-hidden="true">↗</span>}
    </a>
  );
}

export function AuthorContacts({ email, compact = false }: { email: string; compact?: boolean }) {
  const t = useTranslations();
  const mail: Contact = { label: email, href: `mailto:${email}`, icon: "gmail", email: true };

  if (compact) {
    return (
      <nav className="author-contact-nav" aria-label={t("contactFooterLabel")}>
        <ul className="author-contact-list">
          {[{ ...mail, label: t("contactEmail") }, ...directLinks, ...portfolioLinks].map(contact => (
            <li key={contact.icon}><ContactLink contact={contact} /></li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <div className="author-contacts">
      <ContactLink contact={mail} prominent />
      <div className="author-contact-groups">
        <div>
          <h3>{t("contactDirect")}</h3>
          <ul className="author-contact-list">
            {directLinks.map(contact => <li key={contact.icon}><ContactLink contact={contact} /></li>)}
          </ul>
        </div>
        <div>
          <h3>{t("contactPlatforms")}</h3>
          <ul className="author-contact-list">
            {portfolioLinks.map(contact => <li key={contact.icon}><ContactLink contact={contact} /></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
