import type {Metadata} from "next";
import {WorkShowcase} from "@/components/WorkShowcase";
export const metadata:Metadata={title:"Our work",description:"Selected projects from Pentimo Digital."};
export default function WorkPage(){return <><section className="page-hero"><div className="container"><div className="eyebrow">Selected projects</div><h1>Thoughtful work.<br/><span className="gradient-text">Made for real people.</span></h1><p>A selection of projects delivered by Pentimo Digital.</p></div></section><section className="section"><div className="container"><WorkShowcase/></div></section></>}
