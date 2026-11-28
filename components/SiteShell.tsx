"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServiceAssistant } from "@/components/ServiceAssistant";

export function SiteShell({children}:{children:React.ReactNode}){
 const pathname=usePathname();
 if(pathname.startsWith("/admin"))return <>{children}</>;
 return <><Header/><main>{children}</main><Footer/><ServiceAssistant/></>;
}
