import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dialogue 3" detail="Make room for both." />;
}