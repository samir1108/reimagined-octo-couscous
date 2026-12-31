import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holy 2" detail="Keep the thread." />;
}