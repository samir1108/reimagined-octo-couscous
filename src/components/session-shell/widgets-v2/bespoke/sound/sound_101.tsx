import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant" detail="Let the tone arrive." />;
}