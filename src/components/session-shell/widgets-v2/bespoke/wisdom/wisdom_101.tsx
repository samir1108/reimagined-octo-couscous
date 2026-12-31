import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sutra" detail="Read it twice." />;
}