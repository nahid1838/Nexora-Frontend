import { Breadcrumb } from "@/components/ui/Breadcrumb";
import ui from "@/components/ui/public.module.css";
import styles from "./PageBanner.module.css";

type PageBannerProps = {
  label: string;
  title: string;
  description: string;
};

export function PageBanner({ label, title, description }: PageBannerProps) {
  return (
    <div className={styles.banner}>
      <div className={`${ui.container} ${styles.inner}`}>
        <Breadcrumb label={label} />
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}
