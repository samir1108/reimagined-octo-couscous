import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Repair" detail="Make room for both." />;
}