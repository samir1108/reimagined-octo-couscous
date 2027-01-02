import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Music" detail="Follow the fading edge." />;
}