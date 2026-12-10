import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { FiPhone, FiMail, FiMapPin, FiClock, FiCheckCircle, FiPlus, FiMinus } from "react-icons/fi";

const Contact = () => {
  const [formData, setFormData] = useState({ name: "", email: "", orderNumber: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const contactCards = [
    {
      icon: FiMapPin,
      title: "Flagship Store & Studio",
      detail: <><strong className="block text-[#1A1A1A]">Berlin Flagship Boutique</strong>Friedrichstraße 140, 10117 Berlin, Germany</>,
      action: <a href="https://maps.google.com/?q=Friedrichstra%C3%9Fe+140,+10117+Berlin,+Germany" target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-semibold text-[#C53030] hover:underline">Get directions</a>,
    },
    {
      icon: FiPhone,
      title: "Direct Support",
      detail: <><a href="tel:+25821592159" className="block break-words font-semibold text-[#1A1A1A] hover:text-[#C53030]">+(258) 2159-2159</a><a href="mailto:concierge@roiser-fashion.com" className="block break-all text-[#595D62] hover:text-[#C53030]">concierge@roiser-fashion.com</a></>,
      action: <p className="mt-3 text-xs text-[#595D62]">We aim to respond within one business day.</p>,
    },
    {
      icon: FiClock,
      title: "Store & Support Hours",
      detail: <><span className="block">Mon – Fri: 8:00am – 6:00pm</span><span className="block">Saturday: 9:00am – 5:00pm</span><span className="block">Sunday: Closed</span></>,
      action: <p className="mt-3 text-xs font-medium text-[#1A1A1A]">Customer support available 24/7</p>,
    },
  ];

  const faqs = [
    { title: "Shipping & delivery", answer: "Complimentary delivery is available on orders over $150. Your order updates and delivery details are shared after checkout." },
    { title: "Returns & exchanges", answer: "Eligible purchases may be returned within 30 days. Please contact our team if you need help with a return." },
    { title: "Order tracking", answer: "Use the tracking details sent with your order confirmation, or contact customer support and we can help locate your order." },
    { title: "Sizing assistance", answer: "Send us the item name and your usual measurements. Our team can help you choose a suitable size." },
  ];

  const handleSubmit = (event) => {
    event.preventDefault();
    if (formData.name && formData.email && formData.message && !isSubmitting) {
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        setSubmitted(true);
        setFormData({ name: "", email: "", orderNumber: "", subject: "", message: "" });
        window.setTimeout(() => setSubmitted(false), 6000);
      }, 350);
    }
  };

  const updateField = (field) => (event) => setFormData((current) => ({ ...current, [field]: event.target.value }));
  const fieldClass = "w-full min-w-0 rounded-xl border border-transparent bg-[#F6F6F6] px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-gray-400 focus:border-[#1A1A1A] focus:bg-white";

  return (
    <>
      <Helmet>
        <title>Customer Support | Roiser Ecommerce</title>
        <meta
          name="description"
          content="Contact Roiser Ecommerce for help with fashion orders, shipping, returns, sizing, and product questions."
        />
      </Helmet>

      <main className="overflow-x-clip bg-white">
        <div className="border-b border-gray-200 bg-[#F5F5F3] py-12 md:py-16">
          <Container>
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div><h1 className="font-Jost text-3xl font-bold text-[#1A1A1A] sm:text-4xl">Contact Us</h1><p className="mt-1 text-xs text-[#595D62] sm:text-sm">We’re here to help with your Roiser experience.</p></div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#595D62] sm:text-sm"><Link to="/" className="transition-colors hover:text-[#1A1A1A]">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="font-semibold text-[#1A1A1A]">Contact</span></nav>
            </div>
          </Container>
        </div>

        <Container className="py-8 sm:py-10 md:py-14">
          <section aria-label="Contact information" className="mb-8 grid min-w-0 grid-cols-1 gap-4 md:mb-10 md:grid-cols-3 md:gap-6">
            {contactCards.map(({ icon: Icon, title, detail, action }) => <article key={title} className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-2xs sm:p-7"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-lg text-[#C53030]"><Icon aria-hidden="true" /></div><h2 className="mb-2 font-Jost text-lg font-bold text-[#1A1A1A]">{title}</h2><div className="break-words text-xs leading-5 text-[#595D62] sm:text-sm">{detail}</div>{action}</article>)}
          </section>

          <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
            <section className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7 lg:p-10">
              <h2 className="font-Jost text-2xl font-bold text-[#1A1A1A]">Send Us a Message</h2>
              <p className="mb-7 mt-2 text-xs leading-relaxed text-[#595D62] sm:text-sm">Share a few details and our customer care team will get back to you.</p>

              {submitted ? (
                <div role="status" aria-live="polite" className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-800">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-xl text-emerald-600" aria-hidden="true" />
                  <div><h3 className="mb-1 text-sm font-bold">Message Sent Successfully!</h3><p className="text-xs leading-relaxed text-emerald-700">Thank you for reaching out. We have received your inquiry and our team will contact you shortly.</p></div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                    <div><label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Full Name *</label><input id="contact-name" type="text" autoComplete="name" required value={formData.name} onChange={updateField("name")} placeholder="Your name" className={fieldClass} /></div>
                    <div><label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Email Address *</label><input id="contact-email" type="email" autoComplete="email" required value={formData.email} onChange={updateField("email")} placeholder="name@example.com" className={fieldClass} /></div>
                  </div>
                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                    <div><label htmlFor="contact-order" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Order Number <span className="font-normal text-[#595D62]">(Optional)</span></label><input id="contact-order" type="text" value={formData.orderNumber} onChange={updateField("orderNumber")} placeholder="e.g. RS-10428" className={fieldClass} /></div>
                    <div><label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Subject <span className="font-normal text-[#595D62]">(Optional)</span></label><select id="contact-subject" value={formData.subject} onChange={updateField("subject")} className={`${fieldClass} appearance-none`}><option value="">Select a topic</option><option value="Order support">Order support</option><option value="Shipping">Shipping & delivery</option><option value="Returns">Returns & exchanges</option><option value="Sizing">Sizing assistance</option><option value="Other">Other</option></select></div>
                  </div>
                  <div><label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">Your Message *</label><textarea id="contact-message" required rows="5" value={formData.message} onChange={updateField("message")} placeholder="How can we help?" className={`${fieldClass} resize-y`} /></div>
                  <Button type="submit" disabled={isSubmitting} variant="secondary" size="lg" className="h-12 w-full rounded-xl bg-[#1A1A1A] py-0 text-sm transition-colors hover:bg-[#C53030]">{isSubmitting ? <span className="inline-flex items-center gap-2"><i className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Sending message...</span> : "Send Message"}</Button>
                </form>
              )}
            </section>

            <aside className="min-w-0 space-y-6 lg:col-span-5">
              <section aria-labelledby="location-title">
                <div className="mb-3 flex items-end justify-between gap-3"><div><h2 id="location-title" className="font-Jost text-xl font-bold text-[#1A1A1A]">Find our store</h2><p className="mt-1 text-xs text-[#595D62]">Berlin Flagship Boutique</p></div><a href="https://maps.google.com/?q=Friedrichstra%C3%9Fe+140,+10117+Berlin,+Germany" target="_blank" rel="noreferrer" className="shrink-0 text-xs font-semibold text-[#C53030] hover:underline">Directions</a></div>
                <div className="h-[240px] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F6F6F6] sm:h-[260px]"><iframe title="Map showing the Roiser Berlin flagship location" src="https://maps.google.com/maps?q=Friedrichstra%C3%9Fe%20140%2C%2010117%20Berlin%2C%20Germany&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" /></div>
              </section>
              <section aria-labelledby="quick-help-title" className="rounded-2xl border border-[#E5E5E5] bg-white p-5 sm:p-6">
                <h2 id="quick-help-title" className="mb-2 font-Jost text-xl font-bold text-[#1A1A1A]">Quick Customer Help</h2>
                <div className="divide-y divide-gray-200">
                  {faqs.map((faq, index) => <div key={faq.title}><h3><button id={`contact-faq-button-${index}`} type="button" aria-expanded={openFaq === index} aria-controls={`contact-faq-panel-${index}`} onClick={() => setOpenFaq((current) => current === index ? null : index)} className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left text-sm font-semibold text-[#1A1A1A] transition-colors hover:text-[#C53030]"><span>{faq.title}</span>{openFaq === index ? <FiMinus className="shrink-0" aria-hidden="true" /> : <FiPlus className="shrink-0" aria-hidden="true" />}</button></h3>{openFaq === index && <div id={`contact-faq-panel-${index}`} role="region" aria-labelledby={`contact-faq-button-${index}`} className="pb-4 pr-6 text-xs leading-relaxed text-[#595D62]">{faq.answer}</div>}</div>)}
                </div>
                <Link to="/faq" className="mt-3 inline-flex text-xs font-semibold text-[#C53030] hover:underline">Visit our Help Center</Link>
              </section>
            </aside>
          </div>
        </Container>
      </main>
    </>
  );
};

export default Contact;
