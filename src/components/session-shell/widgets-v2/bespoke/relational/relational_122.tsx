import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Empathy 2" detail="Make room for both." />;
}