import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Text" detail="Carry it into the day." />;
}