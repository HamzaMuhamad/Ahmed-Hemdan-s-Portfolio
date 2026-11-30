export interface ClientTestimonial {
  id: string;
  quoteText: string;
  clientFullName: string;
  clientRoleTitle: string;
  clientBrandName: string;
  verificationSourceLabel: string;
  verificationProofUrl?: string;
  isVerifiedByAhmed: boolean;
}

// PLACEHOLDER: These generic sample entries are layout content, not real testimonials.
export const clientTestimonials: ClientTestimonial[] = [
  {
    id: "sample-testimonial-01",
    quoteText: "Sample quote: Replace this text with an approved client testimonial.",
    clientFullName: "Sample client 01",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 01",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-02",
    quoteText: "Sample quote: Add a real, approved note about the editing process here.",
    clientFullName: "Sample client 02",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 02",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-03",
    quoteText: "Sample quote: Replace with feedback shared by a real client.",
    clientFullName: "Sample client 03",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 03",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-04",
    quoteText: "Sample quote: Add an approved note about the final edit here.",
    clientFullName: "Sample client 04",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 04",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-05",
    quoteText: "Sample quote: Replace with a real client's feedback on the result.",
    clientFullName: "Sample client 05",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 05",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-06",
    quoteText: "Sample quote: Add an approved comment about working together.",
    clientFullName: "Sample client 06",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 06",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-07",
    quoteText: "Sample quote: Replace with a real testimonial after client approval.",
    clientFullName: "Sample client 07",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 07",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
  {
    id: "sample-testimonial-08",
    quoteText: "Sample quote: Add verified client feedback here when available.",
    clientFullName: "Sample client 08",
    clientRoleTitle: "Sample role",
    clientBrandName: "Sample brand 08",
    verificationSourceLabel: "Sample source — not verified",
    isVerifiedByAhmed: false,
  },
];
