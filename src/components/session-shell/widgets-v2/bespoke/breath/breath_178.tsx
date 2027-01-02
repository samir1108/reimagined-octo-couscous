import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Flow 4" detail="Nothing to force." />;
}