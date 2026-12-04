import { sitePath } from "@/lib/site-path";

export const brandLogoUrl = sitePath("/brand/maxim-presnov.png");

export function BrandLogo() {
  return (
    <img className="brand-logo" src={brandLogoUrl} width={40} height={40} alt="" />
  );
}
