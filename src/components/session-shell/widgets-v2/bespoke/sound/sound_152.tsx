import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Melody 3" detail="Follow the fading edge." />;
}