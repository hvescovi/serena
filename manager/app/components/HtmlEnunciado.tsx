"use client";

import { useMemo } from "react";
import { reescreverImagensHtml } from "@/app/lib/htmlImages";

export interface HtmlEnunciadoProps {
  html: string | null | undefined;
  /** Preserva o aviso "(QUESTÃO ANTIGA)" antes de imagens externas legadas. */
  marcarQuestaoAntiga?: boolean;
  /** Elemento container HTML (padrão "span" para uso inline). */
  as?: "span" | "div";
  className?: string;
}

export default function HtmlEnunciado({
  html,
  marcarQuestaoAntiga = false,
  as = "span",
  className,
}: HtmlEnunciadoProps) {
  // A URL do staff é a mesma no servidor e no cliente (env ou localhost),
  // então a reescrita pode ser feita já na renderização, sem esperar a hidratação.
  const renderedHtml = useMemo(
    () => reescreverImagensHtml(html ?? "", { marcarQuestaoAntiga }),
    [html, marcarQuestaoAntiga]
  );

  const Tag = as;

  return (
    <Tag
      className={className}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}
