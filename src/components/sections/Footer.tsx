import { Suspense } from "react";
import Container from "@/components/ui/Container";
import FooterView from "@/components/sections/FooterView";
import { getSiteInfo, whatsAppLink } from "@/lib/site-settings";

/**
 * Site footer — the white, tiket.com-style footer. The server wrapper reads
 * the admin-configurable identity from the database; the rendering (and the
 * locale-aware copy) lives in the client `FooterView`.
 */
async function FooterContent() {
  const site = await getSiteInfo();
  return <FooterView site={site} waHref={whatsAppLink(site.whatsapp)} />;
}

export default function Footer() {
  return (
    <Suspense
      fallback={
        <footer className="border-t border-line bg-white">
          <Container className="py-12">
            <div className="h-40" />
          </Container>
        </footer>
      }
    >
      <FooterContent />
    </Suspense>
  );
}
