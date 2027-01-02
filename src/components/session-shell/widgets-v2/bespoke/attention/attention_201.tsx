import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchor 6" detail="Soften and return." />;
}