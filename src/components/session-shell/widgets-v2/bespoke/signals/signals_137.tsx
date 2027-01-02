import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals137Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observe 2" detail="Read the signal." />;
}