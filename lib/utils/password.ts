export interface PasswordStrength {
  score: number;
  label: string;
  color: string;
  width: string;
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) {
    return { score, label: "Weak", color: "bg-destructive", width: "w-1/4" };
  }
  if (score <= 4) {
    return { score, label: "Medium", color: "bg-amber-500", width: "w-2/4" };
  }
  if (score <= 5) {
    return { score, label: "Strong", color: "bg-lime-500", width: "w-3/4" };
  }
  return { score, label: "Very Strong", color: "bg-emerald-500", width: "w-full" };
}
