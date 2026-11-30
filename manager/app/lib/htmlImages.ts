import { imagemUrl } from "./api";

export interface ReescreverImagensOptions {
  /** Adiciona o aviso "(QUESTÃO ANTIGA)" antes de tags <img> externas reescritas. */
  marcarQuestaoAntiga?: boolean;
}

const IMG_SRC_REGEX =
  /(<img\b[^>]*?\bsrc\s*=\s*)(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi;

/**
 * Reescreve atributos `<img src=...>` que referenciam arquivos externos
 * (não `data:`, `http(s):` nem caminhos absolutos `/...`) para `imagemUrl(...)`.
 */
export function reescreverImagensHtml(
  html: string | null | undefined,
  options: ReescreverImagensOptions = {}
): string {
  if (!html) {
    return "";
  }

  const { marcarQuestaoAntiga = false } = options;

  return html.replace(
    IMG_SRC_REGEX,
    (
      match: string,
      prefix: string,
      doubleQuoted?: string,
      singleQuoted?: string,
      unquoted?: string
    ) => {
      const source = doubleQuoted ?? singleQuoted ?? unquoted;
      if (!source || /^(data:|https?:|\/)/i.test(source)) {
        return match;
      }

      const tagReescrita = `${prefix}"${imagemUrl(source)}"`;
      return marcarQuestaoAntiga
        ? `(<b>QUESTÃO ANTIGA</b>)${tagReescrita}`
        : tagReescrita;
    }
  );
}
