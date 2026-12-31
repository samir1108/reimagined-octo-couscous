import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Way" detail="Carry it into the day." />;
}