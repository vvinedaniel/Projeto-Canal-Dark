/** Linha de tinta que desce com a rolagem (animação por rolagem, só CSS). */
export function LinhaTinta() {
  return (
    <div className="linha-tinta" aria-hidden="true">
      <span className="linha-tinta-dentro">
        <svg viewBox="0 0 10 1000" preserveAspectRatio="none">
          <path
            d="M5 0C6.4 60 3.6 130 5.2 200S6.6 330 4.6 410 3.8 540 5.6 620 6.2 760 4.4 840 5.6 940 5 1000"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </span>
    </div>
  );
}
