import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observe" detail="Track it honestly." />;
}