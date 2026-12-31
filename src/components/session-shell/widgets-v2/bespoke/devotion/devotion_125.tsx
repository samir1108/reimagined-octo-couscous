import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Japa 2" detail="Offer it quietly." />;
}