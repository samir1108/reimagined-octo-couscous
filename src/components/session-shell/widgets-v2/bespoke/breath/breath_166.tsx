import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sigh Reset 4" detail="Nothing to force." />;
}