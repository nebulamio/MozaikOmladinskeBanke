import { MUNICIPALITY_TYPE, type MunicipalityType } from "@shared/constants/bank.const";

/** Grad ima gradonačelnika ili gradonačelnicu, opština i općina načelnika ili načelnicu. */
export const mayorSection = (type: MunicipalityType) =>
  type === MUNICIPALITY_TYPE.CITY ? "year.section.mayorCity" : "year.section.mayorMunicipality";
