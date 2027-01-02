import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Echo" detail="Follow the fading edge." />;
}