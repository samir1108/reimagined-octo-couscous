import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harmony 4" detail="Let the tone arrive." />;
}