import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Concentration 5" detail="Soften and return." />;
}