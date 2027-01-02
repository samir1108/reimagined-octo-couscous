import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bowl 2" detail="Let the tone arrive." />;
}