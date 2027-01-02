import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Measure" detail="Track it honestly." />;
}