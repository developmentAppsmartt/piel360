import type { FaqBlock, LandingContent } from "./content/types";

/** El schema pide texto plano: viñetas en líneas y la tabla fila por fila. */
function faqAnswerText(blocks: FaqBlock[]): string {
  return blocks
    .map((block) =>
      "p" in block
        ? block.p
        : "list" in block
          ? block.list.map((entry) => `• ${entry}`).join("\n")
          : block.table.rows.map((row) => row.join(" | ")).join("\n"),
    )
    .join("\n");
}

/** Schema.org de la landing: la organización, el producto y las preguntas
 * frecuentes (las mismas que se ven en la página). */
export function LandingJsonLd({ content, siteUrl }: { content: LandingContent; siteUrl: string }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: content.meta.siteName,
        url: siteUrl,
        logo: `${siteUrl}/logo-piel360.png`,
        slogan: content.footer.tagline,
      },
      {
        "@type": "SoftwareApplication",
        name: content.meta.siteName,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web, Android",
        description: content.meta.description,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faq.groups.flatMap((group) => group.items).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: faqAnswerText(item.a) },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // El contenido es nuestro (content/es.ts); se escapa `<` para que ningún
      // texto pueda cerrar la etiqueta.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
