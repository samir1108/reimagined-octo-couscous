import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Probe 3" detail="What are you avoiding?" />;
}