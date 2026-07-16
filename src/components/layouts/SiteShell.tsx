import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
export function SiteShell({ children }: { children: React.ReactNode }) { return <><Navbar/><main id="main-content">{children}</main><Footer/></>; }
