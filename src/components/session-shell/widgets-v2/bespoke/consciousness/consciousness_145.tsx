import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self 3" detail="Notice the notice." />;
}