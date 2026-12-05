import PlaceCard from "./PlaceCard";
import type { Place } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { u } from "@/i18n/ui";

// إن كان أقرب مكان أبعد من هذا الحد، نُخفي القسم بدل عرض أماكن بعيدة مضللة
const MAX_NEAREST_KM = 300;
const MAX_ITEMS = 3;
const EARTH_RADIUS_KM = 6371;

const rad = (deg: number) => (deg * Math.PI) / 180;

function validCoord(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" && Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    typeof lng === "number" && Number.isFinite(lng) && lng >= -180 && lng <= 180
  );
}

// معادلة Haversine: المسافة بين نقطتين على سطح الأرض بالكيلومتر، بلا أي حزمة
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export default async function NearbyPlaces({
  current,
  places,
  excludeIds = [],
}: {
  current: Place;
  places: Place[];
  excludeIds?: string[];
}) {
  // المكان الحالي بلا إحداثيات صحيحة: نُخفي القسم
  if (!validCoord(current.lat, current.lng)) return null;

  // نُقصي المكان الحالي وما سبق عرضه في قسم «نفس الجهة»، وكل مكان بلا إحداثيات صحيحة
  const skip = new Set<string>([current.id, ...excludeIds]);
  const ranked = places
    .filter((p) => !skip.has(p.id) && validCoord(p.lat, p.lng))
    .map((p) => ({ p, km: haversineKm(current.lat, current.lng, p.lat, p.lng) }))
    .sort((a, b) => a.km - b.km);

  // لا أماكن متبقية، أو أقربها أبعد من الحد: نُخفي القسم
  if (ranked.length === 0 || ranked[0].km > MAX_NEAREST_KM) return null;

  const l = await getLocale();
  const nearest = ranked.slice(0, MAX_ITEMS).map((x) => x.p);

  return (
    <section aria-labelledby="nearby" className="mb-16">
      <h2 id="nearby" dir={l === "ar" ? "rtl" : "ltr"} className="mb-4 text-2xl">{u("nearby_places", l)}</h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {nearest.map((x) => <PlaceCard key={x.id} p={x} />)}
      </ul>
    </section>
  );
}