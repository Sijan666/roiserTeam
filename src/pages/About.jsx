import React from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { FiCheck, FiTruck, FiRefreshCw, FiShield, FiHeart, FiArrowRight } from "react-icons/fi";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { useCatalog } from "../hooks/useCatalog";

const About = () => {
  const { products, categories } = useCatalog();
  const dressCategory = categories.find((category) => category.slug === "womens-dresses");
  const shirtCategory = categories.find((category) => category.slug === "mens-shirts");
  const storyImage = products.find((product) => product.category === "womens-dresses")?.image || dressCategory?.image;
  const detailImage = products.find((product) => product.category === "mens-shirts")?.image || shirtCategory?.image;

  const highlights = [
    "Curated styles for women, men and everyday occasions",
    "Easy 30-day returns on eligible purchases",
    "Complimentary delivery on orders over $150",
  ];
  const metrics = [
    { value: "24", label: "Curated collections" },
    { value: "30 days", label: "Easy returns" },
    { value: "$150+", label: "Complimentary delivery" },
    { value: "24/7", label: "Customer support" },
  ];
  const guarantees = [
    { icon: FiTruck, title: "Free & fast shipping", text: "Complimentary delivery on orders over $150, with order updates along the way." },
    { icon: FiRefreshCw, title: "Easy 30-day returns", text: "Take time to decide. Eligible items can be returned within 30 days." },
    { icon: FiShield, title: "Secure checkout", text: "A straightforward checkout experience with trusted payment options." },
    { icon: FiHeart, title: "Here to help", text: "Our customer support team is available around the clock to assist." },
  ];

  return (
    <>
      <Helmet>
        <title>About Our Fashion Story | Roiser Ecommerce</title>
        <meta
          name="description"
          content="Learn about Roiser Ecommerce and our curated collection of modern fashion, clothing, accessories, and everyday styles."
        />
      </Helmet>

      <main className="overflow-x-clip bg-white">
        <div className="border-b border-gray-200 bg-[#F5F5F3] py-12 md:py-16">
          <Container>
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div>
                <h1 className="font-Jost text-3xl font-bold text-[#1A1A1A] sm:text-4xl">About Roiser</h1>
                <p className="mt-1 text-xs text-[#595D62] sm:text-sm">A modern fashion store for the way you like to dress.</p>
              </div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#595D62] sm:text-sm">
                <Link to="/" className="transition-colors hover:text-[#1A1A1A]">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="font-semibold text-[#1A1A1A]">About Us</span>
              </nav>
            </div>
          </Container>
        </div>

        <section className="py-10 md:py-16">
          <Container>
            <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-14">
              <div className="order-2 min-w-0 lg:order-1">
                <span className="mb-3 inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C53030]">Since 2018 · Modern Fashion Store</span>
                <h2 className="font-Jost text-2xl font-bold leading-snug text-[#1A1A1A] sm:text-4xl">Find the pieces that feel like you.</h2>
                <p className="mt-4 text-sm leading-6 text-[#595D62]">Roiser makes it easy to discover fashion for every day and every occasion. We bring together clothing, shoes, bags and accessories in one considered storefront, with new styles to explore across our collections.</p>
                <p className="mt-3 text-sm leading-6 text-[#595D62]">From a dependable everyday favorite to something made for a special moment, our goal is to make finding your next look feel simple and enjoyable.</p>
                <ul className="mt-5 space-y-3">
                  {highlights.map((highlight) => <li key={highlight} className="flex min-w-0 items-start gap-2.5 text-sm text-[#1A1A1A]"><FiCheck aria-hidden="true" className="mt-0.5 shrink-0 text-base text-[#C53030]" /><span>{highlight}</span></li>)}
                </ul>
                <Link to="/shop" className="mt-7 inline-flex"><Button variant="primary" size="md">Explore Collection <FiArrowRight aria-hidden="true" className="ml-2" /></Button></Link>
              </div>
              <div className="order-1 grid min-w-0 grid-cols-5 items-center gap-3 lg:order-2">
                <figure className="relative col-span-3 min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-[#F6F6F6]">
                  {storyImage ? <img src={storyImage} alt="Women's fashion from the Roiser collection" className="aspect-[4/5] w-full object-contain p-3" /> : <div className="aspect-[4/5] animate-pulse bg-[#F6F6F6]" />}
                  <figcaption className="absolute bottom-3 left-3 rounded bg-white/95 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#1A1A1A] shadow-sm">The Roiser collection</figcaption>
                </figure>
                <figure className="col-span-2 mt-12 min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-[#F6F6F6] sm:mt-16">
                  {detailImage ? <img src={detailImage} alt="Selected menswear from Roiser" className="aspect-[3/4] w-full object-contain p-2" /> : <div className="aspect-[3/4] animate-pulse bg-[#F6F6F6]" />}
                </figure>
              </div>
            </div>
          </Container>
        </section>

        <section aria-label="Roiser store highlights" className="border-y border-gray-200 bg-[#F6F6F6]">
          <Container className="grid grid-cols-2 sm:grid-cols-4">
            {metrics.map((metric, index) => <div key={metric.label} className={`min-w-0 px-2 py-5 text-center sm:px-4 sm:py-7 ${index % 2 === 0 ? "border-r" : ""} ${index < 2 ? "border-b sm:border-b-0" : ""} border-gray-200 ${index < 3 ? "sm:border-r" : "sm:border-r-0"}`}><p className="font-Jost text-xl font-bold text-[#1A1A1A] sm:text-3xl">{metric.value}</p><p className="mt-1 text-[10px] leading-snug text-[#595D62] sm:text-xs">{metric.label}</p></div>)}
          </Container>
        </section>

        <section className="py-12 md:py-20">
          <Container>
            <div className="mx-auto mb-9 max-w-xl text-center sm:mb-12">
              <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#C53030]">Shopping with Roiser</span>
              <h2 className="font-Jost text-2xl font-bold text-[#1A1A1A] sm:text-3xl">A little more ease, at every step</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#595D62] sm:text-sm">Helpful service and simple essentials that make shopping feel straightforward.</p>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {guarantees.map(({ icon: Icon, title, text }) => <article key={title} className="min-w-0 rounded-md border border-gray-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-xs sm:p-6"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-lg text-[#C53030]"><Icon aria-hidden="true" /></div><h3 className="font-Jost text-base font-bold text-[#1A1A1A]">{title}</h3><p className="mt-2 text-xs leading-relaxed text-[#595D62]">{text}</p></article>)}
            </div>
          </Container>
        </section>

        <section className="border-y border-gray-200 bg-[#F5F5F3] py-10 md:py-14">
          <Container>
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-2xl"><span className="text-xs font-bold uppercase tracking-widest text-[#C53030]">Discover Roiser</span><h2 className="mt-2 font-Jost text-2xl font-bold text-[#1A1A1A] sm:text-3xl">Your next favorite is waiting.</h2><p className="mt-2 text-sm text-[#595D62]">Browse the latest collections or get in touch with our team.</p></div>
              <div className="flex flex-wrap gap-3"><Link to="/shop"><Button variant="primary" size="md">Shop Collection</Button></Link><Link to="/contact" className="inline-flex min-h-11 items-center justify-center rounded-[3px] border border-[#1A1A1A] px-5 text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#1A1A1A] hover:text-white">Contact Us</Link></div>
            </div>
          </Container>
        </section>
      </main>
    </>
  );
};

export default About;
