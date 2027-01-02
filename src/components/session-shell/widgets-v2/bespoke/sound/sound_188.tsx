import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 5" detail="Follow the fading edge." />;
}