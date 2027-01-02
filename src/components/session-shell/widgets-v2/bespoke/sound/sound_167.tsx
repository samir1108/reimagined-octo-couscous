import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Soundscape 4" detail="Let the tone arrive." />;
}