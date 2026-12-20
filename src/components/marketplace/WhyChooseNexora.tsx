import styles from "./WhyChooseNexora.module.css";

const benefits = [
  {
    title: "Secure purchases",
    description: "Once checkout opens, Nexora will verify each payment before unlocking your files.",
    icon: <path d="M12 2 3.5 5.5V11c0 5 3.8 9 8.5 11 4.7-2 8.5-6 8.5-11V5.5L12 2Zm-4 10 2.6 2.6 5.4-5.4" />,
  },
  {
    title: "Instant access",
    description: "You’ll be able to download your purchase as soon as payment is confirmed.",
    icon: <path d="M12 3v12m-5-5 5 5 5-5M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" />,
  },
  {
    title: "Seller tools",
    description: "Update listings, replace files and resubmit products after admin feedback.",
    icon: <path d="M4 5h8m4 0h4M4 12h3m4 0h9M4 19h8m4 0h4M12 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm5 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z" />,
  },
  {
    title: "Clear product details",
    description: "Compare prices, check ratings and see file types and sizes before you decide.",
    icon: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 12h8m-8 5h5" />,
  },
];

export function WhyChooseNexora() {
  return (
    <section className={styles.section} aria-labelledby="benefits-title">
      <h2 id="benefits-title">Why Choose <span>Nexora</span></h2>
      <ul className={styles.grid}>
        {benefits.map(({ title, description, icon }) => (
          <li className={styles.card} key={title}>
            <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              {icon}
            </svg>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
