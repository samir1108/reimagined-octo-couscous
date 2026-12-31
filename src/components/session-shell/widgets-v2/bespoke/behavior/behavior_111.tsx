import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Momentum" detail="Do it without commentary." />;
}