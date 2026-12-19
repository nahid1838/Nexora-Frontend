import styles from "./seller.module.css";

// Each file has its own group so it can slide into view behind the folder lip.
export function CreatorArtwork() {
  return (
    <svg className={styles.art} viewBox="0 0 640 490" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="folder-back" x2="0" y2="1">
          <stop stopColor="#ff5259" />
          <stop offset=".24" stopColor="#970317" />
          <stop offset="1" stopColor="#45000e" />
        </linearGradient>
        <linearGradient id="folder-face" x1=".2" y1="0" x2=".65" y2="1">
          <stop stopColor="#ff585e" />
          <stop offset=".28" stopColor="#fa2535" />
          <stop offset=".72" stopColor="#dc0b20" />
          <stop offset="1" stopColor="#a5031a" />
        </linearGradient>
        <linearGradient id="folder-rim" x2=".3" y2="1">
          <stop stopColor="#ffbab9" />
          <stop offset=".5" stopColor="#ff5361" />
          <stop offset="1" stopColor="#b1081d" />
        </linearGradient>
        <linearGradient id="poster-sky" x2="0" y2="1">
          <stop stopColor="#ffb184" />
          <stop offset=".6" stopColor="#ff3a38" />
          <stop offset="1" stopColor="#811129" />
        </linearGradient>
        <linearGradient id="editor" x2=".75" y2="1">
          <stop stopColor="#47454c" />
          <stop offset="1" stopColor="#111116" />
        </linearGradient>
        <radialGradient id="folder-glow">
          <stop stopColor="#fb142c" stopOpacity=".45" />
          <stop offset="1" stopColor="#e10e21" stopOpacity="0" />
        </radialGradient>
        <path id="glint" d="M0-15Q1-1 14 0Q1 1 0 15Q-1 1-14 0Q-1-1 0-15" />
      </defs>

      <ellipse cx="322" cy="448" rx="221" ry="20" fill="url(#folder-glow)" />
      <g transform="rotate(-19 320 246)" stroke="#ff919f">
        <ellipse cx="320" cy="246" rx="313" ry="131" strokeOpacity=".28" />
        <ellipse cx="320" cy="246" rx="298" ry="118" strokeOpacity=".4" strokeDasharray="2 9" />
        <circle cx="23" cy="287" r="4" fill="#ff4f55" />
        <circle cx="623" cy="213" r="4" fill="#ff4f55" />
      </g>

      <g transform="rotate(-6 320 260)">
        <path d="M141 371V164Q141 144 161 144H259L295 173H475Q496 173 496 194V371Q496 400 468 400H170Q141 400 141 371Z"
          fill="url(#folder-back)" stroke="#ff5961" strokeWidth="2" />

        {/* Type specimen with baseline guides */}
        <g className={styles.typeCard}>
          <g transform="rotate(7 321 170)">
            <rect x="225" y="46" width="192" height="238" rx="15" fill="#f9f5ec" stroke="white" strokeWidth="3" />
            <path d="M239 75H403M239 96H403M239 129H403M259 65V175M387 65V175"
              stroke="#bb3239" strokeOpacity=".48" strokeDasharray="3 3" />
            <text x="321" y="129" fill="#211c20" fontSize="80" textAnchor="middle"
              fontFamily="Georgia, serif" letterSpacing="-4">Aa</text>
          </g>
        </g>

        {/* Sunset illustration */}
        <g className={styles.poster}>
          <g transform="rotate(-14 234 222)">
            <rect x="146" y="94" width="177" height="214" rx="16" fill="#fff1e5" />
            <rect x="154" y="102" width="161" height="198" rx="10" fill="url(#poster-sky)" />
            <circle cx="246" cy="157" r="33" fill="#fff3ce" />
            <path d="M154 175L175 161L195 175L212 172L242 191L276 169L315 150V284H154Z" fill="#cc2930" />
            <path d="M154 184L175 177L207 198L233 208L265 182L282 185L315 165V283H154Z" fill="#821931" />
            <path d="M154 183L192 204L239 226L275 208L315 193V287H154Z" fill="#311124" />
            <path d="M171 139q6-2 10 3 3-6 9-6m0-10q4-1 7 2 2-4 7-4" stroke="#641123" strokeWidth="2" />
          </g>
        </g>

        {/* Code file */}
        <g className={styles.codeCard}>
          <g transform="translate(0 -14) rotate(23 425 218)">
            <rect x="338" y="106" width="178" height="213" rx="15" fill="url(#editor)" stroke="#89848b" strokeWidth="2" />
            <circle cx="356" cy="124" r="4" fill="#ff5258" />
            <circle cx="369" cy="124" r="4" fill="#dad8dd" />
            <circle cx="382" cy="124" r="4" fill="#918f98" />
            <path d="M339 141H515" stroke="white" strokeOpacity=".18" />
            <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="7">
              <path d="M400 168L378 186L400 204M454 168L476 186L454 204" stroke="white" />
              <path d="M435 161L418 211" stroke="#ff505e" />
            </g>
          </g>
        </g>

        {/* Folded front with the Nexora ribbon mark */}
        <path d="M124 244Q121 226 141 226H499Q519 226 515 247L493 382Q490 408 464 408H176Q149 408 146 382Z" fill="#820417" />
        <path d="M123 238Q120 220 140 220H500Q520 220 516 241L493 376Q490 401 464 401H176Q149 401 146 376Z"
          fill="url(#folder-face)" stroke="url(#folder-rim)" strokeWidth="3" />
        <path d="M135 225H502" stroke="white" strokeOpacity=".38" strokeWidth="2" strokeLinecap="round" />
        <g transform="translate(277 265) scale(.9)" fill="white">
          <path opacity=".65" d="M4 46h25v19Q29 79 4 94ZM32 61l19 18-30 12q11-9 11-22zM69 34h12q11 0 11 12v23H69z" />
          <path d="M4 56V38c0-21 19-30 35-15l31 30c9 9 18 6 22-3v19c0 22-19 31-35 16L26 54C17 45 9 47 4 56Z" />
          <path d="M63 17h10v10H63zm11 9h9v9h-9zm-2-17h8v8h-8zm10-7h8v8h-8zm6 13h7v7h-7z" />
        </g>
      </g>

      <g className={styles.sparkles} fill="white">
        <use href="#glint" x="109" y="84" />
        <use href="#glint" x="542" y="333" />
        <use href="#glint" transform="translate(563 316) scale(.53)" fill="#ff6b75" />
        <use href="#glint" transform="translate(482 61) scale(.56)" fill="#ff6b75" />
      </g>
    </svg>
  );
}
