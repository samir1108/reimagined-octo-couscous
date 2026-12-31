import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Way 4" detail="Carry it into the day." />;
}