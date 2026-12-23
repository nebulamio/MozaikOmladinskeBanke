import intesaLogo from "../../assets/payments/intesa-logo.png";
import mastercardIdCheckLogo from "../../assets/payments/mastercard-idcheck-logo.png";
import mastercardLogo from "../../assets/payments/mastercard-logo.png";
import monriBadge from "../../assets/payments/monri-badge.png";
import visaLogo from "../../assets/payments/visa-logo.png";
import visaSecureLogo from "../../assets/payments/visa-secure-logo.jpg";

/** Veličine prikaza u pikselima, kao u starom sistemu. */
const SIZE = {
  BANK: { width: 150, height: 40 },
  CARD: { width: 50, height: 40 },
  PROGRAM: { width: 70, height: 60 },
} as const;

/**
 * Logotipi banke, kartica i sigurnosnih programa s adresama iz starog sistema; uslov za kartično plaćanje.
 * Nazivi su zaštićena imena, pa se ne prevode.
 */
export const BANK_LOGOS = [
  { name: "Intesa Sanpaolo Banka", image: intesaLogo, link: "https://intesasanpaolobanka.ba/", ...SIZE.BANK },
  { name: "VISA", image: visaLogo, link: "https://www.visasoutheasteurope.com/", ...SIZE.CARD },
  { name: "MasterCard", image: mastercardLogo, link: "https://www.mastercard.com", ...SIZE.CARD },
  {
    name: "VISA Secure",
    image: visaSecureLogo,
    link: "http://www.visa.ca/verified/infopane/index.html",
    ...SIZE.PROGRAM,
  },
  {
    name: "MasterCard ID Check",
    image: mastercardIdCheckLogo,
    link: "https://mea.mastercard.com/en-region-mea/personal/safety-and-security/securecode.html#:~:text=Mastercard%20SecureCode%20is%20a%20private,t%20able%20to%20see%20it",
    ...SIZE.PROGRAM,
  },
  { name: "Secured by Monri", image: monriBadge, link: "https://monri.com", ...SIZE.PROGRAM },
] as const;
