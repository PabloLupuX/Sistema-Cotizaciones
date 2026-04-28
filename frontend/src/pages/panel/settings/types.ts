export type CompanySettingForm = {
  ruc: string;
  businessName: string;
  tradeName: string;
  address: string;
  department: string;
  province: string;
  district: string;
  phone: string;
  cellphone: string;
  email: string;
  website: string;
  quoteValidDays: number;
  quoteTerms: string;
  footerText: string;
  logoUrl: string;
};

export const initialCompanySettingForm: CompanySettingForm = {
  ruc: "",
  businessName: "",
  tradeName: "",
  address: "",
  department: "",
  province: "",
  district: "",
  phone: "",
  cellphone: "",
  email: "",
  website: "",
  quoteValidDays: 7,
  quoteTerms: "",
  footerText: "",
  logoUrl: "",
};