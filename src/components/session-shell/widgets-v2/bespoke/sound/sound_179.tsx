import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Scale 4" detail="Let the tone arrive." />;
}