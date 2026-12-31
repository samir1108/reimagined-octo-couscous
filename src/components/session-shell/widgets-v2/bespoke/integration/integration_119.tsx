import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="All" detail="One line to keep." />;
}