import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant 3" detail="Hear, then rest." />;
}