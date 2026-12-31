import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Light" detail="Carry it into the day." />;
}