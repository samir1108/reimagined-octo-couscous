import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quiet 2" detail="Space is already here." />;
}