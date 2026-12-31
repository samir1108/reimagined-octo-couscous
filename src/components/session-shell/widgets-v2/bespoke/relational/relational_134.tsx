import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holding 2" detail="Make room for both." />;
}