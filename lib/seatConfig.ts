// Seat configuration for per-seat tools
// In production, this would be fetched from vendor billing APIs
// (GitHub API, Notion API, etc.)

export interface SeatConfig {
  tool: string;
  seatsLicensed: number;
  costPerSeatPerMonth: number;
}

export const SEAT_CONFIG: SeatConfig[] = [
  { tool: 'GitHub Copilot', seatsLicensed: 15, costPerSeatPerMonth: 19 },
  { tool: 'Midjourney', seatsLicensed: 20, costPerSeatPerMonth: 30 },
  { tool: 'Notion AI', seatsLicensed: 25, costPerSeatPerMonth: 8 },
  { tool: 'ChatGPT Plus', seatsLicensed: 10, costPerSeatPerMonth: 20 },
  { tool: 'Jasper', seatsLicensed: 5, costPerSeatPerMonth: 49 },
  { tool: 'Canva Magic Studio', seatsLicensed: 8, costPerSeatPerMonth: 17 },
  { tool: 'Copy.ai', seatsLicensed: 5, costPerSeatPerMonth: 36 },
  { tool: 'Otter.ai', seatsLicensed: 10, costPerSeatPerMonth: 8 },
  { tool: 'Cursor', seatsLicensed: 8, costPerSeatPerMonth: 20 },
];

export function getSeatConfig(tool: string): SeatConfig | undefined {
  return SEAT_CONFIG.find((s) => s.tool === tool);
}
