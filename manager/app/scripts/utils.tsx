import { reescreverImagensHtml } from "@/app/lib/htmlImages";

export interface Student {
  nome: string;
  email: string;
  observacao: string;
}

export function StudentsCsvToJson(csvString: string): Student[] {
  const lines = csvString.split("\n").filter(Boolean);
  return lines.map((line) => {
    const [nome, email, observacao] = line.split(",");
    return { nome: nome?.trim(), email: email?.trim(), observacao: observacao?.trim() };
  });
}

// usado para questões antigas que tem imagem em arquivo externo
export function ajustaImagens(texto: string): string {
  return reescreverImagensHtml(texto, { marcarQuestaoAntiga: true });
}
