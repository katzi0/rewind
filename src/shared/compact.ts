export function compact<T extends object>(patch: T): Partial<T> {
  // FIX (ticket 8): drop only fields that are not set; 0 and null are real values ("clear the late fee")
  return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)) as Partial<T>;
}
