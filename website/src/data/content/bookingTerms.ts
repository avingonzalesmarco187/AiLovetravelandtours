export interface TermsSection {
  title: string;
  paragraphs: string[];
}

/* Terms and conditions shown in the booking form before the guest agrees to them. */
export const BOOKING_FORM_TERMS: TermsSection[] = [
  {
    title: "Equipment Responsibility",
    paragraphs: [
      "All equipment provided by AiLove Travel & Tours or its partner operator is issued to the guest in good and usable condition. Guests are expected to use the equipment properly and responsibly throughout the tour or activity.",
    ],
  },
  {
    title: "Lost or Missed Equipment",
    paragraphs: [
      "The guest agrees to immediately report any equipment that is lost, missing, or accidentally left behind. If equipment is not returned at the end of the tour, the guest may be charged the replacement cost of the missing item.",
    ],
  },
  {
    title: "Damaged Equipment",
    paragraphs: [
      "If equipment is returned damaged due to improper use, negligence, intentional damage, or failure to follow the instructions provided by the tour staff, the guest may be charged for the reasonable repair or replacement cost of the equipment.",
      "Normal wear and tear, ordinary use, or damage caused by circumstances beyond the guest's reasonable control will not automatically be considered the guest's responsibility.",
    ],
  },
  {
    title: "Assessment of Charges",
    paragraphs: [
      "Any applicable charge will be based on the actual condition of the equipment and the reasonable repair or replacement cost. The guest will be informed of the damage or loss and the applicable charge before payment is requested.",
    ],
  },
  {
    title: "Cancellation Policy",
    paragraphs: [
      "Please be advised that same-day cancellations and no-shows are strictly non-refundable, as food, transportation, and other tour arrangements have already been prepared and reserved in advance.",
      "We kindly request that any changes, rescheduling, or cancellations be communicated to AiLove Travel & Tours as early as possible.",
      "Thank you for your understanding and for choosing AiLove Travel & Tours. We look forward to welcoming you to Coron, Palawan!",
    ],
  },
  {
    title: "Acknowledgement",
    paragraphs: [
      "By signing below, I confirm that I have received the equipment and understand my responsibility to take reasonable care of all items provided to me. I acknowledge that I may be charged for equipment that is lost, missing, or damaged due to my negligence, misuse, or improper handling, subject to the terms above.",
      "I agree to return all equipment after the tour in the same condition in which it was provided, allowing for normal wear and tear.",
    ],
  },
];
