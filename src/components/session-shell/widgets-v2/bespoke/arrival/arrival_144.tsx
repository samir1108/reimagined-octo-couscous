import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Welcome 3" detail="Nothing to prepare." />;
}