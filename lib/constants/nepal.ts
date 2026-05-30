export const NEPAL_PROVINCES = [
  { value: "province-1", label: "Province No. 1", labelNe: "प्रदेश नं. १" },
  { value: "province-2", label: "Madhesh Pradesh", labelNe: "मधेश प्रदेश" },
  { value: "bagmati", label: "Bagmati Pradesh", labelNe: "बागमती प्रदेश" },
  { value: "gandaki", label: "Gandaki Pradesh", labelNe: "गण्डकी प्रदेश" },
  { value: "lumbini", label: "Lumbini Pradesh", labelNe: "लुम्बिनी प्रदेश" },
  { value: "karnali", label: "Karnali Pradesh", labelNe: "कर्णाली प्रदेश" },
  { value: "sudurpashchim", label: "Sudurpashchim Pradesh", labelNe: "सुदूरपश्चिम प्रदेश" },
] as const;

export const NEPAL_DISTRICTS: Record<string, string[]> = {
  "province-1": [
    "Bhojpur", "Dhankuta", "Ilam", "Jhapa", "Khotang", "Morang",
    "Okhaldhunga", "Panchthar", "Sankhuwasabha", "Solukhumbu",
    "Sunsari", "Taplejung", "Terhathum", "Udayapur",
  ],
  "province-2": [
    "Bara", "Dhanusha", "Mahottari", "Parsa", "Rautahat",
    "Saptari", "Sarlahi", "Siraha",
  ],
  bagmati: [
    "Bhaktapur", "Chitwan", "Dhading", "Dolakha", "Kathmandu",
    "Kavrepalanchok", "Lalitpur", "Makwanpur", "Nuwakot",
    "Ramechhap", "Rasuwa", "Sindhuli", "Sindhupalchok",
  ],
  gandaki: [
    "Baglung", "Gorkha", "Kaski", "Lamjung", "Manang",
    "Mustang", "Myagdi", "Nawalpur", "Parbat", "Syangja",
    "Tanahun",
  ],
  lumbini: [
    "Arghakhanchi", "Banke", "Bardiya", "Dang", "Gulmi",
    "Kapilvastu", "Nawalparasi (West)", "Palpa", "Pyuthan",
    "Rolpa", "Rukum (East)", "Rupandehi",
  ],
  karnali: [
    "Dailekh", "Dolpa", "Humla", "Jajarkot", "Jumla",
    "Kalikot", "Mugu", "Rukum (West)", "Salyan", "Surkhet",
  ],
  sudurpashchim: [
    "Achham", "Baitadi", "Bajhang", "Bajura", "Dadeldhura",
    "Darchula", "Doti", "Kailali", "Kanchanpur",
  ],
};

export const MUNICIPALITIES: Record<string, string[]> = {};
