import Image from "next/image";
export function QRCodeDisplay({ src, label = "Scan to verify ticket" }: { src: string; label?: string }) {
  return <figure className="ticket-qr-display"><Image src={src} alt={label} width={175} height={175} unoptimized/><figcaption>{label}</figcaption></figure>;
}
