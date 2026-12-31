import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Care" detail="Make room for both." />;
}