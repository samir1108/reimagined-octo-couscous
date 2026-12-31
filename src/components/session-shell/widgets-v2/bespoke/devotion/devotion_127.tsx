import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Devotion 2" detail="Repeat gently." />;
}