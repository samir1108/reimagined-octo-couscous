import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harmony" detail="Let the tone arrive." />;
}