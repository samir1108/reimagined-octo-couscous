import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound174Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 4" detail="No need to name it." />;
}