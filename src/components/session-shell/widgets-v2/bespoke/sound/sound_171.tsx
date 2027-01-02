import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm 4" detail="Hear, then rest." />;
}