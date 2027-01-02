import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Monitor 3" detail="Track it honestly." />;
}