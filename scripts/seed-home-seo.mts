#!/usr/bin/env node --experimental-strip-types
// Seeds the home page "about" blocks shown above the footer (`SeoBlock`).
//
// The rest of the content tables stay operator-owned (see seed-content.mts),
// but these blocks are the site's own explanation copy, so they ship as a
// starting point. Idempotent: rows are upserted by slug, and an operator can
// edit, deactivate or delete them in the admin afterwards.
//
// Run:  npm run db:seed-home-seo

import "dotenv/config";
import { db } from "../src/prisma/db.ts";

type Section = { heading: string; body: string };

const blocks: {
  slug: string;
  titleEn: string;
  titleId: string;
  sortOrder: number;
  sections: Section[];
  sectionsId: Section[];
}[] = [
  {
    slug: "why-bali-fast-trip",
    titleEn: "Why book with BALI FAST TRIP?",
    titleId: "Kenapa pesan lewat BALI FAST TRIP?",
    sortOrder: 0,
    sections: [
      {
        heading: "Skip the airport queues",
        body: "Our greeters meet you at the arrival gate, handle fast-track immigration and baggage, and stay with you until you reach your driver or the lounge.",
      },
      {
        heading: "Private, fixed-rate transport",
        body: "Airport transfers and chauffeur service with professional drivers and flight tracking. The price you see is the price you pay.",
      },
      {
        heading: "One concierge for the trip",
        body: "eVOA applications and curated tours across Indonesia can be arranged in the same place, with a team reachable on WhatsApp.",
      },
    ],
    sectionsId: [
      {
        heading: "Bebas antrean bandara",
        body: "Greeter kami menyambut di ujung garbarata, membantu fast track imigrasi dan bagasi, lalu mendampingi sampai Anda bertemu sopir atau masuk lounge.",
      },
      {
        heading: "Transport privat, harga pasti",
        body: "Transfer bandara dan layanan sopir dengan pengemudi profesional serta pelacakan penerbangan. Harga yang tertera adalah yang Anda bayar.",
      },
      {
        heading: "Satu layanan untuk seluruh perjalanan",
        body: "Pengajuan eVOA dan tour pilihan di seluruh Indonesia bisa diurus di tempat yang sama, dengan tim yang bisa dihubungi lewat WhatsApp.",
      },
    ],
  },
  {
    slug: "how-it-works",
    titleEn: "How it works",
    titleId: "Cara kerja",
    sortOrder: 1,
    sections: [
      {
        heading: "1. Choose your service",
        body: "Pick Airport VIP Service, Transport, Tour Package or eVOA, then fill in the date, airport or destination, and number of passengers.",
      },
      {
        heading: "2. Complete your details",
        body: "Add passenger and contact details, choose any add-ons, and pay securely by card, QRIS or PayPal.",
      },
      {
        heading: "3. Travel with your e-ticket",
        body: "Your confirmation and e-ticket arrive by email and are always available in My Booking. Show the QR code on arrival.",
      },
    ],
    sectionsId: [
      {
        heading: "1. Pilih layanan",
        body: "Pilih Airport VIP Service, Transport, Tour Package, atau eVOA, lalu isi tanggal, bandara atau destinasi, dan jumlah penumpang.",
      },
      {
        heading: "2. Lengkapi data",
        body: "Isi data penumpang dan kontak, pilih add-on bila perlu, lalu bayar dengan aman lewat kartu, QRIS, atau PayPal.",
      },
      {
        heading: "3. Jalan dengan e-ticket",
        body: "Konfirmasi dan e-ticket dikirim ke email dan selalu tersedia di My Booking. Tunjukkan QR code saat tiba.",
      },
    ],
  },
  {
    slug: "about-bali-fast-trip",
    titleEn: "About BALI FAST TRIP",
    titleId: "Tentang BALI FAST TRIP",
    sortOrder: 2,
    sections: [
      {
        heading: "Indonesian travel concierge",
        body: "PT BALI FAST TRIP helps travellers move through Indonesia with airport fast track, private transport and curated tours.",
      },
      {
        heading: "Where we operate",
        body: "Soekarno-Hatta, Ngurah Rai, Juanda, Kualanamu and selected regional airports, plus tours to Bali, Lombok, Yogyakarta, Labuan Bajo and beyond.",
      },
      {
        heading: "Bilingual support",
        body: "Our team assists in Indonesian and English, before and during your trip, by WhatsApp, email and phone.",
      },
    ],
    sectionsId: [
      {
        heading: "Konsultan perjalanan Indonesia",
        body: "PT BALI FAST TRIP membantu wisatawan melewati bandara Indonesia dengan fast track, transport privat, dan tour pilihan.",
      },
      {
        heading: "Area layanan",
        body: "Soekarno-Hatta, Ngurah Rai, Juanda, Kualanamu dan bandara daerah terpilih, serta tour ke Bali, Lombok, Yogyakarta, Labuan Bajo, dan lainnya.",
      },
      {
        heading: "Dukungan dua bahasa",
        body: "Tim kami membantu dalam bahasa Indonesia dan Inggris, sebelum dan selama perjalanan, lewat WhatsApp, email, dan telepon.",
      },
    ],
  },
];

async function main() {
  let created = 0;
  let updated = 0;

  for (const block of blocks) {
    const existing = await db.orm.public.SeoBlock
      .select("id")
      .where({ slug: block.slug })
      .first();

    const payload = {
      titleEn: block.titleEn,
      titleId: block.titleId,
      sections: block.sections as never,
      sectionsId: block.sectionsId as never,
      sortOrder: block.sortOrder,
      active: true,
    };

    if (existing) {
      await db.orm.public.SeoBlock.where({ id: existing.id }).update(payload);
      updated++;
      continue;
    }

    await db.orm.public.SeoBlock.create({
      id: crypto.randomUUID(),
      slug: block.slug,
      ...payload,
    });
    created++;
  }

  console.log(`SeoBlock: +${created} created, ${updated} updated.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.close();
  });
