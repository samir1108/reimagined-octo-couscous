import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sense 3" detail="Read the signal." />;
}