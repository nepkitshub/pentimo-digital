import type {Metadata} from "next";
import {CafeAdminPortal} from "@/components/CafeAdminPortal";

export const metadata:Metadata={
 title:"Business Owner Portal",
 description:"A dedicated management workspace for café, restaurant and hotel teams."
};

export default function CafeAdminPage(){return <CafeAdminPortal/>}
