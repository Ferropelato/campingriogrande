import Image from "next/image";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WeatherStrip } from "@/components/site/weather-strip";
import { BookingWidget } from "@/components/site/booking/booking-widget";
import { BeforeYouCome } from "@/components/site/before-you-come";
import { getLang, type Lang } from "@/lib/i18n";

const T: Record<Lang, Record<string, string>> = {
  es: {
    heroLocation: "Villa Yacanto · Calamuchita · Córdoba",
    heroTitle: "Camping Río Grande",
    heroSubtitle:
      "Parcelas de acampe, cabañas y el río más transparente de Calamuchita. Desconexión real, a los pies de la sierra.",
    bookNow: "Reservar ahora",
    seeLodging: "Ver alojamientos",
    statReviews: "357 reseñas",
    statRiver: "Río natural",
    statRiverSub: "Ollas y saltos",
    statWifi: "Wifi Starlink",
    statWifiSub: "En el quincho",
    statHotWater: "Agua caliente",
    statHotWaterSub: "En duchas",
    placeEyebrow: "El lugar",
    placeTitle: "Inmersión real en la sierra de Calamuchita",
    placeBody:
      "Ubicado en la zona rural de Villa Yacanto, Río Grande es un destino pensado para la desconexión y el contacto directo con un paisaje serrano agreste y preservado. El río que le da nombre al camping es el protagonista: aguas transparentes y ollas profundas ideales para nadar y saltar desde las rocas.",
    lodgingEyebrow: "Alojamiento",
    lodgingTitle: "Elegí tu forma de quedarte",
    lodgingSubtitle: "Desde la carpa propia hasta una cabaña con techo.",
    campTitle: "Zona de acampe",
    campDesc:
      "Parcelas con sombra, asadores con parrilla propia y baños nuevos a pocos pasos.",
    campTag: "Se permiten perros pequeños",
    cabinsTitle: "Cabañas y dormis",
    cabinsDesc:
      "Más resguardo que una carpa, para quienes buscan algo de estructura sin perder el espíritu del lugar.",
    cabinsTag: "Desconexión total",
    quinchoTitle: "El quincho",
    quinchoDesc:
      "El corazón social del camping: parrilla común, mesas techadas, luz, enchufes y wifi vía Starlink.",
    quinchoTag: "Punto de conectividad",
    servicesEyebrow: "Servicios",
    servicesTitle: "Lo rústico, con lo esencial cubierto",
    showerTitle: "Duchas con agua caliente",
    showerDesc: "Vestidores separados, instalaciones nuevas.",
    shopTitle: "Proveeduría",
    shopDesc: "Productos básicos y bebidas. Traé tus frescos.",
    restaurantTitle: "Restaurante",
    restaurantDesc: "Comida casera para los días en que preferís no cocinar.",
    wifiTitle: "Wifi Starlink",
    wifiDesc: "Conexión en el quincho; en el resto, desconexión total.",
    galleryEyebrow: "Galería",
    galleryTitle: "El río, las sierras y el camping",
    contactEyebrow: "Reservá tu estadía",
    contactTitle: "Te esperamos en Río Grande",
    contactBody:
      "Contanos tus fechas y te confirmamos disponibilidad de parcela o cabaña.",
    contactLocationLabel: "Ubicación",
    contactLocationValue: "Villa Yacanto, Calamuchita, Córdoba",
    contactContactLabel: "Contacto",
    contactContactValue: "WhatsApp — a confirmar con el camping",
    contactAccessLabel: "Acceso",
    contactAccessValue: "Camino de ripio desde Villa Yacanto",
    bookWhatsapp: "Reservar por WhatsApp",
  },
  en: {
    heroLocation: "Villa Yacanto · Calamuchita · Córdoba, Argentina",
    heroTitle: "Camping Río Grande",
    heroSubtitle:
      "Tent sites, cabins and the clearest river in Calamuchita. Real disconnection, at the foot of the sierra.",
    bookNow: "Book now",
    seeLodging: "See lodging",
    statReviews: "357 reviews",
    statRiver: "Natural river",
    statRiverSub: "Pools and jumps",
    statWifi: "Starlink wifi",
    statWifiSub: "At the common area",
    statHotWater: "Hot water",
    statHotWaterSub: "In the showers",
    placeEyebrow: "The place",
    placeTitle: "A real escape into the Calamuchita sierra",
    placeBody:
      "Located in the rural area of Villa Yacanto, Río Grande is a destination built for disconnecting and direct contact with a wild, preserved mountain landscape. The river that gives the campground its name is the star: clear water and deep pools perfect for swimming and jumping from the rocks.",
    lodgingEyebrow: "Lodging",
    lodgingTitle: "Pick how you want to stay",
    lodgingSubtitle: "From your own tent to a roofed cabin.",
    campTitle: "Camping area",
    campDesc:
      "Shaded sites, your own grill, and new bathrooms just steps away.",
    campTag: "Small dogs allowed",
    cabinsTitle: "Cabins & dorms",
    cabinsDesc:
      "More shelter than a tent, for those who want a bit of structure without losing the spirit of the place.",
    cabinsTag: "Total disconnection",
    quinchoTitle: "The common area",
    quinchoDesc:
      "The social heart of the campground: shared grill, covered tables, lighting, outlets and Starlink wifi.",
    quinchoTag: "Wifi spot",
    servicesEyebrow: "Services",
    servicesTitle: "Rustic, with the essentials covered",
    showerTitle: "Hot water showers",
    showerDesc: "Separate changing rooms, new facilities.",
    shopTitle: "General store",
    shopDesc: "Basic products and drinks. Bring your own fresh food.",
    restaurantTitle: "Restaurant",
    restaurantDesc: "Home-style food for the days you'd rather not cook.",
    wifiTitle: "Starlink wifi",
    wifiDesc: "Connection at the common area; total disconnection elsewhere.",
    galleryEyebrow: "Gallery",
    galleryTitle: "The river, the sierra and the campground",
    contactEyebrow: "Book your stay",
    contactTitle: "We're waiting for you at Río Grande",
    contactBody:
      "Tell us your dates and we'll confirm site or cabin availability.",
    contactLocationLabel: "Location",
    contactLocationValue: "Villa Yacanto, Calamuchita, Córdoba, Argentina",
    contactContactLabel: "Contact",
    contactContactValue: "WhatsApp — to be confirmed with the campground",
    contactAccessLabel: "Access",
    contactAccessValue: "Gravel road from Villa Yacanto",
    bookWhatsapp: "Book via WhatsApp",
  },
};

export default async function HomePage() {
  const lang = await getLang();
  const t = T[lang];

  return (
    <>
      <SiteHeader />

      <section className="relative flex h-[78vh] min-h-[460px] items-end">
        <Image
          src="/images/camping-2.avif"
          alt="Río Grande, aguas transparentes entre las sierras"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/75" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-14 text-stone-50">
          <span className="text-sm font-semibold uppercase tracking-wide text-amber-300">
            {t.heroLocation}
          </span>
          <h1 className="mt-3 max-w-xl text-balance font-serif text-5xl font-semibold leading-tight sm:text-6xl">
            {t.heroTitle}
          </h1>
          <p className="mt-4 max-w-md text-lg text-stone-200">{t.heroSubtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#contacto"
              className="rounded-lg bg-orange-700 px-5 py-3 font-semibold text-white hover:bg-orange-800"
            >
              {t.bookNow}
            </a>
            <a
              href="#alojamiento"
              className="rounded-lg border border-white/50 bg-white/10 px-5 py-3 font-semibold text-white"
            >
              {t.seeLodging}
            </a>
          </div>
        </div>
      </section>

      <WeatherStrip />

      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-10 gap-y-4 px-5 py-5 text-center">
          <Stat value="9.4 / 10" label={t.statReviews} />
          <Stat value={t.statRiver} label={t.statRiverSub} />
          <Stat value={t.statWifi} label={t.statWifiSub} />
          <Stat value={t.statHotWater} label={t.statHotWaterSub} />
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid items-center gap-11 md:grid-cols-2">
          <Image
            src="/images/camping.avif"
            alt="Espacio del quincho de Camping Río Grande"
            width={640}
            height={480}
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <div>
            <span className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              {t.placeEyebrow}
            </span>
            <h2 className="mt-2 text-balance font-serif text-3xl font-semibold">
              {t.placeTitle}
            </h2>
            <p className="mt-4 text-stone-600">{t.placeBody}</p>
          </div>
        </div>
      </section>

      <section id="alojamiento" className="mx-auto max-w-6xl px-5 py-16">
        <SectionHead
          eyebrow={t.lodgingEyebrow}
          title={t.lodgingTitle}
          subtitle={t.lodgingSubtitle}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <LodgingCard
            image="/images/camping-1.avif"
            title={t.campTitle}
            description={t.campDesc}
            tag={t.campTag}
          />
          <LodgingCard
            image="/images/camping-3.avif"
            title={t.cabinsTitle}
            description={t.cabinsDesc}
            tag={t.cabinsTag}
            tagClass="bg-sky-50 text-sky-700"
          />
          <LodgingCard
            image="/images/camping-4.avif"
            title={t.quinchoTitle}
            description={t.quinchoDesc}
            tag={t.quinchoTag}
          />
        </div>
      </section>

      <section id="servicios" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead eyebrow={t.servicesEyebrow} title={t.servicesTitle} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Service icon="💧" title={t.showerTitle} description={t.showerDesc} />
            <Service icon="🛒" title={t.shopTitle} description={t.shopDesc} />
            <Service icon="🍲" title={t.restaurantTitle} description={t.restaurantDesc} />
            <Service icon="📶" title={t.wifiTitle} description={t.wifiDesc} />
          </div>
        </div>
      </section>

      <BeforeYouCome lang={lang} />

      <section id="galeria" className="mx-auto max-w-6xl px-5 py-16">
        <SectionHead eyebrow={t.galleryEyebrow} title={t.galleryTitle} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <GalleryImage src="/images/camping-2.avif" alt="Río" className="col-span-2 row-span-2 aspect-square" />
          <GalleryImage src="/images/camping.avif" alt="Quincho" className="aspect-square" />
          <GalleryImage src="/images/camping-1.avif" alt="Parcelas" className="aspect-square" />
          <GalleryImage src="/images/camping-3.avif" alt="Cabañas" className="aspect-square" />
          <GalleryImage src="/images/camping-4.avif" alt="Espacio social" className="aspect-square" />
        </div>
      </section>

      <section id="contacto" className="bg-emerald-950 py-16 text-stone-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wide text-amber-300">
              {t.contactEyebrow}
            </span>
            <h2 className="mt-2 text-balance font-serif text-3xl font-semibold">
              {t.contactTitle}
            </h2>
            <p className="mt-3 text-emerald-100/80">{t.contactBody}</p>
            <ul className="mt-6 flex flex-col gap-3 text-sm">
              <ContactItem label={t.contactLocationLabel} value={t.contactLocationValue} />
              <ContactItem label={t.contactContactLabel} value={t.contactContactValue} />
              <ContactItem label={t.contactAccessLabel} value={t.contactAccessValue} />
            </ul>
            <a
              href="#"
              className="mt-7 inline-block rounded-lg bg-orange-700 px-5 py-3 font-semibold text-white hover:bg-orange-800"
            >
              {t.bookWhatsapp}
            </a>
          </div>
          <BookingWidget lang={lang} />
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-serif text-xl font-semibold text-emerald-800">{value}</p>
      <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-9 max-w-xl text-center">
      <span className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
        {eyebrow}
      </span>
      <h2 className="mt-1 text-balance font-serif text-3xl font-semibold">{title}</h2>
      {subtitle && <p className="mt-2.5 text-stone-500">{subtitle}</p>}
    </div>
  );
}

function LodgingCard({
  image,
  title,
  description,
  tag,
  tagClass = "bg-amber-50 text-amber-700",
}: {
  image: string;
  title: string;
  description: string;
  tag: string;
  tagClass?: string;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <Image src={image} alt={title} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
      <div className="p-5">
        <h3 className="font-semibold text-stone-900">{title}</h3>
        <p className="mt-2 text-sm text-stone-500">{description}</p>
        <span className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tagClass}`}>
          {tag}
        </span>
      </div>
    </article>
  );
}

function Service({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-lg text-white">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
      <p className="mt-1 text-sm text-stone-500">{description}</p>
    </div>
  );
}

function GalleryImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`}>
      <Image src={src} alt={alt} fill className="object-cover" />
    </div>
  );
}

function ContactItem({ label, value }: { label: string; value: string }) {
  return (
    <li>
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">{label}</p>
      <p className="text-emerald-50">{value}</p>
    </li>
  );
}
