import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sense 2" detail="Track it honestly." />;
}