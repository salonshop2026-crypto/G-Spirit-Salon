import { Link } from "react-router-dom";
import { 
  Crown, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ArrowRight, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Youtube, 
  MessageCircle,
  Sparkles 
} from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 sm:mt-24 border-t border-[#EAE4D9] bg-gradient-to-b from-[#FAF8F5] via-[#F5EFEB] to-[#ECE4D8] text-stone-800 font-sans">
      {/* Top Banner: Brand Statement & Booking CTA */}
      <div className="border-b border-[#EAE4D9]/80 py-8 sm:py-12">
        <div className="container-x flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF2DE] border border-[#E7D09C] text-[#8C6219] text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="h-3 w-3 text-[#A8792F]" />
              Signature Salon Experience
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Elevate your personal style with G-Spirit.
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-600 font-normal">
              Book your bespoke appointment today and experience unmatched European artistry, precision styling, and luxury care.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-3">
            <Link
              to="/services"
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#C9982E] via-[#DDB04E] to-[#B38328] hover:from-[#B88722] hover:to-[#9F721E] text-stone-950 font-serif font-bold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-full bg-white hover:bg-stone-50 border border-[#DACFBD] text-stone-800 font-semibold text-xs sm:text-sm shadow-2xs hover:shadow-xs transition-all active:scale-95 flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366] fill-[#25D366]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer Grid */}
      <div className="container-x py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Brand & Bio */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="relative h-11 w-11 rounded-full bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] p-[1.5px] shadow-xs shrink-0 flex items-center justify-center">
                <div className="h-full w-full rounded-full bg-gradient-to-b from-[#FAF5EB] via-[#F4E3BD] to-[#E9CA7C] flex items-center justify-center relative overflow-hidden">
                  <span className="font-serif font-black text-stone-950 text-2xl tracking-tighter leading-none -mt-0.5">
                    G
                  </span>
                  <Crown className="h-2.5 w-2.5 text-stone-900 absolute top-1 right-2 fill-stone-900" />
                </div>
              </div>
              <div className="flex flex-col text-left">
                <span className="font-cinzel text-xl font-bold tracking-widest text-stone-900 leading-none group-hover:text-[#B38328] transition-colors">
                  G-SPIRIT
                </span>
                <span className="text-[10px] tracking-[0.38em] font-medium text-stone-500 uppercase leading-tight mt-0.5">
                  SALON & SPA
                </span>
              </div>
            </Link>
            <p className="text-xs text-stone-600 leading-relaxed font-normal">
              A premier luxury salon dedicated to precision haircuts, couture hair colouring, bespoke scalp rituals, and revitalizing skin treatments for men and women.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow G-Spirit on Instagram"
                className="w-8 h-8 rounded-full bg-white border border-[#DACFBD] text-stone-700 hover:text-[#C9982E] hover:border-[#C9982E] flex items-center justify-center shadow-2xs transition-all hover:scale-105"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow G-Spirit on Facebook"
                className="w-8 h-8 rounded-full bg-white border border-[#DACFBD] text-stone-700 hover:text-[#C9982E] hover:border-[#C9982E] flex items-center justify-center shadow-2xs transition-all hover:scale-105"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Connect on LinkedIn"
                className="w-8 h-8 rounded-full bg-white border border-[#DACFBD] text-stone-700 hover:text-[#C9982E] hover:border-[#C9982E] flex items-center justify-center shadow-2xs transition-all hover:scale-105"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Subscribe on YouTube"
                className="w-8 h-8 rounded-full bg-white border border-[#DACFBD] text-stone-700 hover:text-[#C9982E] hover:border-[#C9982E] flex items-center justify-center shadow-2xs transition-all hover:scale-105"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wide text-stone-900 uppercase mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-600 font-medium">
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> Salon Services
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> Retail Store
                </Link>
              </li>
              <li>
                <Link to="/styles" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> Styles & Transformations
                </Link>
              </li>
              <li>
                <Link to="/stores" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> Salon Locations
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> VIP Membership Club
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#B38328] transition-colors flex items-center gap-1.5">
                  <span className="text-[#C9982E]">›</span> My Account & Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Signature Treatments */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wide text-stone-900 uppercase mb-4">
              Signature Treatments
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-600 font-medium">
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Bespoke French Balayage & Highlights
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Creative Director Precision Haircut
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Hydra-Glow Anti-Aging Facial
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Royal Hot Towel Beard Sculpting
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Kérastase Fusio-Dose Scalp Ritual
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B38328] transition-colors">
                  Japanese Head Spa & Stress Relief
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Salon Hours & Concierge */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wide text-stone-900 uppercase mb-4">
              Salon Concierge
            </h4>
            <div className="space-y-3 text-xs text-stone-600">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-stone-800">Opening Hours</div>
                  <div className="mt-0.5 text-stone-600">Monday – Sunday: 9:00 AM – 9:00 PM</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-stone-800">Flagship Locations</div>
                  <div className="mt-0.5 text-stone-600">Bandra West & Vikhroli, Mumbai</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-stone-800">Direct Enquiries</div>
                  <a href="tel:+919876543210" className="mt-0.5 text-stone-700 hover:text-[#B38328] font-medium block">
                    +91 98765 43210
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-stone-800">Email Concierge</div>
                  <a href="mailto:concierge@gspiritsalon.com" className="mt-0.5 text-stone-700 hover:text-[#B38328] font-medium block">
                    concierge@gspiritsalon.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sub-Footer Bar */}
      <div className="border-t border-[#EAE4D9]/80 py-6 bg-[#ECE4D8]/50">
        <div className="container-x flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-xs text-stone-500 font-medium">
          <div>
            © {new Date().getFullYear()} G-SPIRIT SALON. All rights reserved. Crafted for luxury & distinction.
          </div>
          <div className="flex items-center gap-4 text-stone-600">
            <Link to="/services" className="hover:text-stone-900 transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link to="/services" className="hover:text-stone-900 transition-colors">Terms of Service</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-stone-900 transition-colors">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
