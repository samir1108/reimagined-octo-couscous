import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mindful 2" detail="Soften and return." />;
}