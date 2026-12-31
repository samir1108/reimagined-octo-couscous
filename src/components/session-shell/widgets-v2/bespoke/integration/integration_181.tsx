import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Seal 5" detail="Carry one thing forward." />;
}