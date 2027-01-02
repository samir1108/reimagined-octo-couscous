import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Note 5" detail="Let the tone arrive." />;
}