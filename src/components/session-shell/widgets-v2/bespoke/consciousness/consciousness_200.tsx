import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observer 6" detail="Space is already here." />;
}