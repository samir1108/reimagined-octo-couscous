import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bell" detail="Follow the fading edge." />;
}