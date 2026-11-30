import { HomeExperience } from "@/components/HomeExperience";

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Laqta – Ahmed Hemdan",
    description:
        "Video editing by Ahmed Hemdan for brands that need attention in the first three seconds.",
    founder: {
        "@type": "Person",
        name: "Ahmed Hemdan",
        jobTitle: "Performance Video Editor",
    },
    serviceType: "Video Editing",
};

export default function HomePage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <HomeExperience />
        </>
    );
}
