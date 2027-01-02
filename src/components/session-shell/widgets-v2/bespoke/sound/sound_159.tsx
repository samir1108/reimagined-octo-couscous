import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Scale 3" detail="Hear, then rest." />;
}