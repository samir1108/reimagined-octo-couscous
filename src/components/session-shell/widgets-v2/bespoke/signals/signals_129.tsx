import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vital 2" detail="Track it honestly." />;
}