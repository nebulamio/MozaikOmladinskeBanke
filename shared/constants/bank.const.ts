export const BANK_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  IN_PREPARATION: "in_preparation",
} as const;
export type BankStatus = (typeof BANK_STATUS)[keyof typeof BANK_STATUS];

/** Kako se zove lokalna zajednica banke; „opština“ i „općina“ su dva naziva koja se ne smiju miješati. */
export const MUNICIPALITY_TYPE = {
  CITY: "city",
  OPSTINA: "opstina",
  OPCINA: "opcina",
} as const;
export type MunicipalityType = (typeof MUNICIPALITY_TYPE)[keyof typeof MUNICIPALITY_TYPE];

export const BANK_PLACE_MAX_LENGTH = 100;
/** OB ID, npr. „GRČ“. */
export const BANK_CODE_MAX_LENGTH = 10;
export const BANK_ADDRESS_MAX_LENGTH = 1000;
export const BANK_FOUNDED_YEAR_MIN = 1990;
export const BANK_FOUNDED_YEAR_MAX = 2100;

export const BANK_YEAR_MIN = 2020;
export const BANK_YEAR_MAX = 2100;
/** Npr. „P+“ i „P++“; nema veze s paketima prava. */
export const FUNDING_PACKAGE_MAX_LENGTH = 10;
export const BANK_YEAR_DESCRIPTION_MAX_LENGTH = 5000;
export const PROTOCOL_MAX_LENGTH = 255;
export const MUNICIPALITY_PERSON_NAME_MAX_LENGTH = 255;
/** Slobodan zapis: općine navode i lokal ili više brojeva. */
export const MUNICIPALITY_PHONE_MAX_LENGTH = 50;
