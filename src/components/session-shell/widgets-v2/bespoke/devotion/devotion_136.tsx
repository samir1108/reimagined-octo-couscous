import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reverence 2" detail="Let the heart lead." />;
}