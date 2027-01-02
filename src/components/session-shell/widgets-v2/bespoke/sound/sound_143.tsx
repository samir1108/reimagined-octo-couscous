import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Drone 3" detail="Let the tone arrive." />;
}