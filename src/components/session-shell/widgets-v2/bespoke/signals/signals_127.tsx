import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stress 2" detail="Just the number." />;
}