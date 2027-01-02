import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant 4" detail="Let the tone arrive." />;
}