import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Seal" detail="One line to keep." />;
}