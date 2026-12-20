import { UserAvatar } from "@/components/ui/UserAvatar";
import styles from "./MarketplaceHighlights.module.css";

export function CreatorPhoto({ name, image, large = false }: { name: string; image: string | null; large?: boolean }) {
  return (
    <UserAvatar name={name} image={image} size={large ? 112 : 72}
      className={large ? styles.avatar + " " + styles.large : styles.avatar} />
  );
}
