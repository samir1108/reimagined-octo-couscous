import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm 2" detail="Let the tone arrive." />;
}