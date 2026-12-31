import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Repair 4" detail="Make room for both." />;
}