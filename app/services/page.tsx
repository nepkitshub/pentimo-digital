import type {Metadata} from "next";
import {ServicesListing} from "@/components/ServicesListing";
export const metadata:Metadata={title:"Services",description:"Web development, graphic design, video editing, online marketing coordination, and digital solutions from Pentimo Digital."};
export default function ServicesPage(){return <ServicesListing/>}
