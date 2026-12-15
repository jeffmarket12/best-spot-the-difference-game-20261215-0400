export interface Dossier {
  slug: string;
  title: string;
  description: string;
  tags: string[];
}

export function buildDossier(data: Dossier): string {
  return JSON.stringify(data, null, 2);
}
