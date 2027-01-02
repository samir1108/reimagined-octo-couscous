import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stress 3" detail="Track it honestly." />;
}