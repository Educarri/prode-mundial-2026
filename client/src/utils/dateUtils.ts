const ART = "America/Argentina/Buenos_Aires";

export function formatMatchDate(date: Date): string {
  const day = date.toLocaleDateString("es-AR", { timeZone: ART, day: "2-digit", month: "short" });
  const time = date.toLocaleTimeString("es-AR", { timeZone: ART, hour: "2-digit", minute: "2-digit", hour12: false });
  return `${day} · ${time} ART`;
}

export function formatMatchDay(date: Date): string {
  return date.toLocaleDateString("es-AR", { timeZone: ART, day: "2-digit", month: "short" });
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString("es-AR", { timeZone: ART, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
}
