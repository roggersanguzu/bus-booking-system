"use client";
import { Download, Printer } from "lucide-react";
export function TicketActions({ qrCode, ticketNumber }: { qrCode: string; ticketNumber: string }) { return <div><button className="button secondary" onClick={() => window.print()}><Printer size={16}/> Print</button><a className="button primary" href={qrCode} download={`${ticketNumber}.png`}><Download size={16}/> Save QR</a></div>; }
