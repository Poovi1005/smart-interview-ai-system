import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to merge Tailwind CSS classes safely without style conflicts.
 * Essential for dynamic components and the Shadcn styling approach.
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
