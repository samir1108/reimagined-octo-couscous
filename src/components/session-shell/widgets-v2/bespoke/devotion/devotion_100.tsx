import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra" detail="Let the heart lead." />;
}