export type ClassValue = string | number | null | false | undefined;

/**
 * Lightweight class name merger avoiding unnecessary dependencies.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
