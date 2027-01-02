import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance" detail="No need to name it." />;
}