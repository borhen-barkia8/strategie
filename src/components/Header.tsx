import { ShoppingBag } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateHome: (sectionId?: string) => void;
}

export function Header({
  cartCount,
  onOpenCart,
  onNavigateHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-lg border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome('top');
          }}
          aria-label="PulseTech — home"
          className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          <Logo markClassName="h-8 w-8" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-9 text-sm font-medium text-[#525866]"
        >
          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('products');
            }}
            className="py-1 hover:text-[#0F1115] transition-colors duration-150 whitespace-nowrap shrink-0 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1.5px] after:bg-[#0F1115] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
          >
            Products
          </a>
          <a
            href="#compare"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('compare');
            }}
            className="py-1 hover:text-[#0F1115] transition-colors duration-150 whitespace-nowrap shrink-0 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1.5px] after:bg-[#0F1115] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
          >
            Compare
          </a>
          <a
            href="#delivery"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('delivery');
            }}
            className="py-1 hover:text-[#0F1115] transition-colors duration-150 whitespace-nowrap shrink-0 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1.5px] after:bg-[#0F1115] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
          >
            Delivery
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('contact');
            }}
            className="py-1 hover:text-[#0F1115] transition-colors duration-150 whitespace-nowrap shrink-0 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1.5px] after:bg-[#0F1115] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
          >
            Contact
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#0F1115] text-white text-sm font-medium hover:bg-[#2563EB] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
