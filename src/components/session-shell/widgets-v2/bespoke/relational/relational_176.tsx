import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Care 4" detail="Make room for both." />;
}