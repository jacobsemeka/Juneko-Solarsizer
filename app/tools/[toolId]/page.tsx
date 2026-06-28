import { EngineeringToolPage } from "@/components/tools/EngineeringToolPage";
import { engineeringTools } from "@/lib/engineeringTools";

export function generateStaticParams() {
  return engineeringTools.map((tool) => ({
    toolId: tool.id
  }));
}

export default async function ToolPage({ params }: { params: Promise<{ toolId: string }> }) {
  const { toolId } = await params;
  return <EngineeringToolPage toolId={toolId} />;
}
