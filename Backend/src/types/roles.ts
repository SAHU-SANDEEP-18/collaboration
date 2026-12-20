export const ROLES = ['customer', 'manager', 'admin'] as const;
export type Role = (typeof ROLES)[number];