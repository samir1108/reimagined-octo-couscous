import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holding 5" detail="Make room for both." />;
}