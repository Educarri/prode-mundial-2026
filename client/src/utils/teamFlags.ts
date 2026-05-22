const ISO_CODES: Record<string, string> = {
  // Grupo A
  "México": "mx",
  "Sudáfrica": "za",
  "República de Corea": "kr",
  "Chequia": "cz",
  // Grupo B
  "Canadá": "ca",
  "Bosnia y Herzegovina": "ba",
  "Catar": "qa",
  "Suiza": "ch",
  // Grupo C
  "Brasil": "br",
  "Marruecos": "ma",
  "Haití": "ht",
  "Escocia": "gb-sct",
  // Grupo D
  "EE. UU.": "us",
  "Paraguay": "py",
  "Australia": "au",
  "Turquía": "tr",
  // Grupo E
  "Alemania": "de",
  "Curazao": "cw",
  "Costa de Marfil": "ci",
  "Ecuador": "ec",
  // Grupo F
  "Países Bajos": "nl",
  "Japón": "jp",
  "Suecia": "se",
  "Túnez": "tn",
  // Grupo G
  "Bélgica": "be",
  "Egipto": "eg",
  "RI de Irán": "ir",
  "Nueva Zelanda": "nz",
  // Grupo H
  "España": "es",
  "Islas de Cabo Verde": "cv",
  "Arabia Saudí": "sa",
  "Uruguay": "uy",
  // Grupo I
  "Francia": "fr",
  "Senegal": "sn",
  "Irak": "iq",
  "Noruega": "no",
  // Grupo J
  "Argentina": "ar",
  "Argelia": "dz",
  "Austria": "at",
  "Jordania": "jo",
  // Grupo K
  "Portugal": "pt",
  "RD Congo": "cd",
  "Uzbekistán": "uz",
  "Colombia": "co",
  // Grupo L
  "Inglaterra": "gb-eng",
  "Croacia": "hr",
  "Ghana": "gh",
  "Panamá": "pa",
  // Aliases para compatibilidad con registros existentes
  "USA": "us",
  "Qatar": "qa",
  "Irán": "ir",
  "Iraq": "iq",
  "Arabia Saudita": "sa",
  "Corea del Sur": "kr",
};

export function teamFlagCode(name: string): string {
  return ISO_CODES[name] ?? "un";
}
