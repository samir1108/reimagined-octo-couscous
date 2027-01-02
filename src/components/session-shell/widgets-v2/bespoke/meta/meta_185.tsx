import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Exit 5" detail="How should this sit?" />;
}