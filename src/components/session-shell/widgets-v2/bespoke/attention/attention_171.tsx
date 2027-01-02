import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trataka 4" detail="Soften and return." />;
}