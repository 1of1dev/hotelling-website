import { Hero } from '@/components/home/Hero'
import {
  ExperiencesSection,
  FAQSection,
  FeaturedStay,
  FinalCTA,
  GalleryTeaser,
  LocationSection,
  OffersSection,
  PopularStays,
  StatsStrip,
  Testimonials,
  WhyChooseUs,
} from '@/components/home/HomeSections'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function HomePage() {
  useDocumentTitle('Escape to the Mountains')
  return (
    <>
      <Hero />
      <StatsStrip />
      <FeaturedStay />
      <PopularStays />
      <WhyChooseUs />
      <ExperiencesSection />
      <OffersSection />
      <GalleryTeaser />
      <Testimonials />
      <LocationSection />
      <FAQSection />
      <FinalCTA />
    </>
  )
}
