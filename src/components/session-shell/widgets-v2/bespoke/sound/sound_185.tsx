import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bowl 5" detail="Let the tone arrive." />;
}