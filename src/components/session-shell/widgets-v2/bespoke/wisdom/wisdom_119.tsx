import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Master" detail="Read it twice." />;
}