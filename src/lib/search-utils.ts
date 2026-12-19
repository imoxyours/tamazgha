// حروف صغيرة + إزالة التشكيل والتطويل + توحيد أشكال الألف والياء، بحلقة على رموز الحروف وبلا regex
export function norm(s: string): string {
  let out = "";
  for (const ch of s.toLowerCase()) {
    const c = ch.codePointAt(0) ?? 0;
    if ((c >= 0x064b && c <= 0x065f) || c === 0x0670 || c === 0x0640) continue;
    if (c === 0x0623 || c === 0x0625 || c === 0x0622 || c === 0x0671) { out += "\u0627"; continue; }
    if (c === 0x0649) { out += "\u064A"; continue; }
    out += ch;
  }
  return out;
}