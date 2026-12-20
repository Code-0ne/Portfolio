export const themes = ["Deep Dark", "Light", "Matrix-lite"] as const;
export type Theme = (typeof themes)[number];
