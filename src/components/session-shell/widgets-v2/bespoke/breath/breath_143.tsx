import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Box Breath 3" detail="Soften and return." />;
}