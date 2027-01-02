import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchor 3" detail="Soften and return." />;
}