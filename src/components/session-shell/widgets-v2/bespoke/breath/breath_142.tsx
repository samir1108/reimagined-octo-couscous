import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Slow Inhale 3" detail="Nothing to force." />;
}