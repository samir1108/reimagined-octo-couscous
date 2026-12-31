import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holy 3" detail="Let the heart lead." />;
}