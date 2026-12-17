import EarnPageContent from "../EarnPageContent";
export default async function EarnSectionPage({params}:{params:Promise<{section:string}>}) { const {section}=await params; return <EarnPageContent section={section}/>; }
