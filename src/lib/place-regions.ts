import places from "@/data/places.json";

export const PLACE_REGIONS: string[] = Array.from(new Set(places.map((p) => p.region)));