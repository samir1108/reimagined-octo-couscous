import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm" detail="Hear, then rest." />;
}