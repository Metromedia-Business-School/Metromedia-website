export function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const all = upper + lower + digits + "!@#";
  let out =
    "Mmbs#" +
    digits[Math.floor(Math.random() * digits.length)] +
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)];
  for (let i = 0; i < 4; i += 1) {
    out += all[Math.floor(Math.random() * all.length)];
  }
  return out;
}

export function getPasswordStrengthError(pw: string): string | null {
  if (pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) {
    return "Password must include uppercase, lowercase, and a number.";
  }
  return null;
}
