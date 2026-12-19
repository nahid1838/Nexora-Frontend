import type { Metadata } from "next";
import Image from "next/image";
import { PageBanner } from "@/components/marketplace/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import ui from "@/components/ui/public.module.css";
import styles from "./about.module.css";

const introduction =
  "Nexora is a marketplace for digital products made by independent creators, from website templates to illustration packs.";

export const metadata: Metadata = {
  title: "About Nexora | Digital Marketplace",
  description: introduction,
};

const audiences = [
  {
    title: "For buyers",
    artwork: "/about/buyers.svg",
    description: "Find a starting point for your project. Use previews, file formats and software requirements to check whether a product fits your workflow.",
  },
  {
    title: "For creators",
    artwork: "/about/creators.svg",
    description: "Turn your original designs, code or templates into digital products. As an approved seller, you keep 90% of each verified sale.",
  },
];

export default function AboutPage() {
  return (
    <main className={ui.page}>
      <PageBanner label="About" title="About Nexora" description={introduction} />
      <section className={ui.section} aria-labelledby="purpose-title">
        <div className={styles.intro}>
          <div>
            <SectionHeading id="purpose-title" label="Our purpose">
              A head start for your <span>next project.</span>
            </SectionHeading>
          </div>
          <p className={styles.story}>
            A designer builds a portfolio template. A photographer turns it into a
            home for their work. Nexora brings those two people together so the
            designer can earn from their craft and the photographer can launch sooner.
          </p>
        </div>
        <div className={styles.audiences}>
          {audiences.map(({ title, artwork, description }) => (
            <div className={`${ui.card} ${styles.card}`} key={title}>
              <Image src={artwork} alt="" width={560} height={186} unoptimized />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
