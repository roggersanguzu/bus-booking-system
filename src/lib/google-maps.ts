export function googleMapsEmbedUrl(latitude: number, longitude: number) {
  const query = `${latitude},${longitude}`;
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;
  return key
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${encodeURIComponent(query)}&zoom=16&maptype=roadmap`
    : `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}

export function googleMapsOpenUrl(latitude: number, longitude: number) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`;
}
