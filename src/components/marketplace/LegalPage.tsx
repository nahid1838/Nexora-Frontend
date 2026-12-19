import type { ReactNode } from "react";
import { PageBanner } from "./PageBanner";
import ui from "@/components/ui/public.module.css";
import styles from "./LegalPage.module.css";

type LegalPageProps = {
  title: string;
  description: string;
  notice: string;
  sections: { id: string; title: string; content: ReactNode }[];
};

export function LegalPage({ title, description, notice, sections }: LegalPageProps) {
  return (
    <main className={ui.page}>
      <PageBanner label={title} title={title} description={description} />
      <div className={`${ui.section} ${styles.content}`}>
        <nav className={styles.contents} aria-label="On this page">
          <p className={ui.label}>On this page</p>
          <ol>
            {sections.map(({ id, title }, index) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={styles.policy}>
          <p className={styles.notice}>
            <strong>Draft for review</strong>
            {notice}
          </p>
          {sections.map(({ id, title, content }) => (
            <section key={id}>
              <h2 id={id} tabIndex={-1}>{title}</h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
