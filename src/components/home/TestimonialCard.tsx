import type { ClientTestimonial } from "../../data/clientTestimonials";

interface TestimonialCardProps {
  testimonial: ClientTestimonial;
  isHiddenFromAssistiveTech?: boolean;
}

export default function TestimonialCard({
  testimonial,
  isHiddenFromAssistiveTech = false,
}: TestimonialCardProps) {
  return (
    <figure
      className="testimonial-card"
      aria-hidden={isHiddenFromAssistiveTech ? true : undefined}
    >
      <span className="testimonial-card-quote-mark" aria-hidden="true">“</span>
      <blockquote className="testimonial-card-quote">{testimonial.quoteText}</blockquote>
      <figcaption className="testimonial-card-footer">
        {testimonial.isVerifiedByAhmed && (
          <span className="testimonial-verified-tick" aria-label="Verified testimonial">✓</span>
        )}
        <span className="testimonial-card-attribution">
          <span className="testimonial-card-name">{testimonial.clientFullName}</span>
          <span className="testimonial-card-meta">
            {testimonial.clientRoleTitle}, {testimonial.clientBrandName} · {testimonial.isVerifiedByAhmed ? "Verified client" : testimonial.verificationSourceLabel}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
