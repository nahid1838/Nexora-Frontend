import { StoreNameForm } from "./StoreNameForm";
import styles from "./SellerCta.module.css";

export function SellerCta() {
  return (
    <section className={styles.banner} aria-labelledby="sell-title">
      <div className={styles.copy}>
        <p className={styles.label}>Become a seller</p>
        <h2 id="sell-title">Open your <span>digital store.</span></h2>
        <p className={styles.description}>
          Sell your templates, artwork and digital tools on Nexora. Keep <strong>90% of every verified sale.</strong>
        </p>
        <StoreNameForm />
      </div>
      <Storefront />
    </section>
  );
}

function Storefront() {
  return (
    <svg className={styles.art} viewBox="0 0 460 340" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="shop-red" x2="0" y2="1">
          <stop stopColor="#ff7177" /><stop offset=".55" stopColor="#fa2436" /><stop offset="1" stopColor="#a60321" />
        </linearGradient>
        <linearGradient id="shop-wall" x2=".8" y2="1">
          <stop stopColor="#56535f" /><stop offset="1" stopColor="#17171d" />
        </linearGradient>
        <path id="shop-spark" d="M0-16Q2-2 15 0Q2 2 0 16Q-2 2-15 0Q-2-2 0-16" fill="currentColor" />
      </defs>
      <ellipse cx="232" cy="298" rx="163" ry="15" fill="#08080a" opacity=".6" />
      <g className={styles.shop}>
        <rect x="101" y="85" width="258" height="195" rx="19" fill="url(#shop-wall)" stroke="#807079" />
        <rect x="117" y="150" width="226" height="115" rx="12" fill="#100e16" stroke="#776473" />
        <g transform="rotate(-9 185 210)">
          <rect x="142" y="170" width="86" height="77" rx="9" fill="#ffebea" />
          <circle cx="205" cy="189" r="9" fill="#ff5362" />
          <path d="m149 234 25-34 16 20 11-12 21 26Z" fill="url(#shop-red)" />
        </g>
        <g transform="rotate(8 278 210)">
          <rect x="243" y="170" width="74" height="77" rx="9" fill="url(#shop-wall)" stroke="#827882" />
          <path d="m267 196-13 13 13 13m25-26 13 13-13 13m-7-32-11 38" stroke="#ff838a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect x="88" y="270" width="284" height="14" rx="7" fill="url(#shop-red)" />
        <path d="M83 125 112 62Q115 55 125 55H335Q345 55 348 62L377 125Z" fill="url(#shop-red)" />
        <path d="M125 125 145 55H179L167 125ZM209 125 213 55H247L251 125ZM293 125 281 55H315L335 125Z" fill="#fff2ec" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} transform={`translate(${83 + i * 42} 124)`} d="M0 0h42v6a21 21 0 0 1-42 0Z"
            fill={i % 2 ? "#eddbdd" : "url(#shop-red)"} />
        ))}
      </g>
      <use href="#shop-spark" x="59" y="182" />
      <use href="#shop-spark" x="384" y="46" />
      <use href="#shop-spark" x="411" y="218" color="#ff5864" />
    </svg>
  );
}
