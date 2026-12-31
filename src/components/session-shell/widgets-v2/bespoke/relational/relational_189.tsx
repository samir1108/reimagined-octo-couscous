import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trust 5" detail="Keep the door open." />;
}