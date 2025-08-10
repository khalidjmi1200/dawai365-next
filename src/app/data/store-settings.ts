export type StoreSettings = {
  storeName: string;
  supportEmail: string;
  phone: string;
  whatsapp: string;
  hours: string;
  address: string;
  license: string;
  social: { instagram?: string; facebook?: string; x?: string; linkedin?: string };
};

export const STORE_SETTINGS: StoreSettings = {
  storeName: "Dawai365",
  supportEmail: "support@dawai365.com",
  phone: "+918002226070",
  whatsapp: "+918002226070",
  hours: "9:00–21:00, Mon–Sun",
  address: "51, Gopalganj, Bihar, India, 841428",
  license: "MOHAP #XXXX",
  social: { instagram: "https://instagram.com/yourhandle" },
};