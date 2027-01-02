import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Echo 4" detail="Follow the fading edge." />;
}