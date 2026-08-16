import Image from "next/image";
import Link from "next/link";
import {
  FiCreditCard,
  FiFacebook,
  FiInstagram,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRotateCcw,
  FiShield,
  FiTruck,
  FiTwitter,
  FiYoutube,
} from "react-icons/fi";

export default function Footer() {
  const features = [
    {
      title: "Free Shipping",
      description: "Free shipping on all orders over 500 EGP",
      icon: <FiTruck className="text-xl" />,
    },
    {
      title: "Easy Returns",
      description: "14 days return policy",
      icon: <FiRotateCcw className="text-xl" />,
    },
    {
      title: "Secure Payment",
      description: "Secure payment with paypal and stripe",
      icon: <FiShield className="text-xl" />,
    },
    {
      title: "24/7 Support",
      description: "Contact us 24/7",
      icon: <FiPhone className="text-xl" />,
    },
  ];

  const footerLinks = {
    shop: [
      { name: "All Products", href: "/products" },
      { name: "Categories", href: "/categories" },
      { name: "Brands", href: "/brands" },
      {
        name: "Electronics",
        href: "/products?category=6439d58a0049ad0b52b9003f",
      },
      {
        name: "Men's Fashion",
        href: "/products?category=6439d2d167d9aa4ca970649f",
      },
    ],
    account: [
      { name: "My Account", href: "/profile" },
      { name: "Order History", href: "/orders" },
      { name: "Wishlist", href: "/wishlist" },
      { name: "Shopping Cart", href: "/cart" },
      { name: "Sign In", href: "/login" },
      { name: "Create Account", href: "/register" },
    ],
    support: [
      { name: "Contact Us", href: "/contacts" },
      { name: "Help Center", href: "/contacts" },
      { name: "Shipping Info", href: "/shipping" },
      { name: "Returns & Refunds", href: "/returns" },
      { name: "Track Order", href: "/order" },
    ],
    legal: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Cookie Policy", href: "/cookies" },
    ],
  };

  return (
    <footer id="footer" className="bg-gray-950 text-white">
      <div className="border-y border-emerald-100 bg-emerald-50 py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div key={index} className="group flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm transition-all duration-300 group-hover:bg-emerald-600 group-hover:text-white">
                  {feature.icon}
                </div>
                <div>
                  <h4 className="mb-0.5 text-sm font-bold text-gray-900">
                    {feature.title}
                  </h4>
                  <p className="text-xs text-gray-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <Link href="/" className="inline-block">
              <div className="rounded-xl bg-white px-4 py-2">
                <Image
                  src="/freshcart-logo.svg"
                  alt="FreshCart"
                  width={140}
                  height={40}
                  className="h-10 w-auto"
                />
              </div>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-gray-400">
              FreshCart is your one-stop destination for quality products. From
              fashion to electronics, we bring you the best brands at
              competitive prices with a seamless shopping experience.
            </p>

            <div className="space-y-4">
              <FooterContact
                icon={<FiPhone />}
                text="+1 (800) 123-4567"
                href="tel:+18001234567"
              />
              <FooterContact
                icon={<FiMail />}
                text="support@freshcart.com"
                href="mailto:support@freshcart.com"
              />
              <div className="flex items-start gap-3 text-sm leading-snug text-gray-400">
                <FiMapPin className="mt-1 shrink-0 text-emerald-500" size={18} />
                <span>123 Commerce Street, New York, NY 10001</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <SocialIcon icon={<FiFacebook />} href="#" />
              <SocialIcon icon={<FiTwitter />} href="#" />
              <SocialIcon icon={<FiInstagram />} href="#" />
              <SocialIcon icon={<FiYoutube />} href="#" />
            </div>
          </div>

          <FooterGrid title="Shop" links={footerLinks.shop} />
          <FooterGrid title="Account" links={footerLinks.account} />
          <FooterGrid title="Support" links={footerLinks.support} />
          <FooterGrid title="Legal" links={footerLinks.legal} />
        </div>
      </div>

      <div className="border-t border-gray-900 bg-black/20">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} FreshCart. All rights reserved.
            </p>

            <div className="flex items-center gap-6">
              <PaymentMethod name="Visa" />
              <PaymentMethod name="Mastercard" />
              <PaymentMethod name="PayPal" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterContact({
  icon,
  text,
  href,
}: {
  icon: React.ReactNode;
  text: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 text-sm leading-snug text-gray-400 transition-colors hover:text-emerald-400"
    >
      <span className="text-emerald-500">{icon}</span>
      <span>{text}</span>
    </a>
  );
}

function FooterGrid({
  title,
  links,
}: {
  title: string;
  links: { name: string; href: string }[];
}) {
  return (
    <div className="space-y-4 lg:col-span-2">
      <h4 className="mb-0.5 text-sm font-bold text-white">{title}</h4>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.name}>
            <Link
              href={link.href}
              className="text-sm text-gray-400 transition-colors duration-200 hover:text-white"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialIcon({
  icon,
  href,
}: {
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex size-10 items-center justify-center rounded-full bg-white/5 text-gray-400 transition-colors duration-200 hover:bg-emerald-600 hover:text-white"
    >
      {icon}
    </Link>
  );
}

function PaymentMethod({ name }: { name: string }) {
  return (
    <div className="flex cursor-default items-center gap-2 text-xs font-medium text-gray-500 grayscale transition-all hover:grayscale-0">
      <FiCreditCard size={16} className="text-emerald-500/50" />
      <span>{name}</span>
    </div>
  );
}
