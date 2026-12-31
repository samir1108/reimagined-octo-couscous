import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Love 2" detail="Make room for both." />;
}