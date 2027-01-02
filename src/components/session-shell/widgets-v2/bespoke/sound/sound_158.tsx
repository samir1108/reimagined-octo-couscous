import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chord 3" detail="Follow the fading edge." />;
}