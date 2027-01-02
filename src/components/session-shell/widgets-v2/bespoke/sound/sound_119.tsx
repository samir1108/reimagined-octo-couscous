import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Scale" detail="Let the tone arrive." />;
}