import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Drone 6" detail="Let the tone arrive." />;
}