import { assinatura, garantido } from "@/content/tracos";

export const MOLDE_GARANTIDO = "molde-garantido";
export const MOLDE_ASSINATURA = "molde-assinatura";

/**
 * Contornos que se repetem na página (o "Garantido" de até nove carimbos e a assinatura,
 * que aparece três vezes) vão uma vez só aqui; cada uso os reaproveita com <use>.
 * Sem isso o HTML passava de 850 KB.
 */
export function Moldes() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <path id={MOLDE_GARANTIDO} d={garantido.d} />
        <path id={MOLDE_ASSINATURA} d={assinatura.d} />
      </defs>
    </svg>
  );
}
