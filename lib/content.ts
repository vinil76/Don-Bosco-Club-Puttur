// All editable site content lives here.

/**
 * Livestream is hidden for now. To bring it back everywhere (hero button, header, phone bar,
 * homepage band, footer link), set this to true and put the stream link in `livestreamUrl`.
 */
export const showLivestream = false;
export const livestreamUrl = "#live"; // e.g. the club's YouTube channel /live page

export const club = {
  name: "Don Bosco Club Puttur",
  legalName: "Don Bosco Club Puttur (Regd.)",
  motto: "Toil and Smile",
  founded: 1967,
  members: 181,
  lifeMembers: 158,
  parish: "Mai De Deus Parish",
  location: "Puttur, Karnataka, India",
  address: ["Church Building, Mai De Deus Parish", "Puttur, Dakshina Kannada", "Karnataka 574201"],
  phone: "+91 00000 00000", // TODO: client to provide
  email: "info@donboscoputtur.com", // TODO: confirm with client
};

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };
export const nav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About", children: [{ href: "/#about", label: "About Us" }, { href: "/#about", label: "Office Bearers" }] },
  { href: "/gallery", label: "Gallery" },
  { href: "/audios", label: "Audios" },
  { href: "/magazines", label: "Magazines" },
  { href: "/#updates", label: "Updates" },
  { href: "#contact", label: "Contact" },
];

export const work = [
  {
    icon: "calendar",
    title: "Special Activities",
    href: "/#updates",
    text: "Programmes, events and initiatives for the growth of our community.",
    image: { src: "/img/slider.jpg", alt: "Members gathered at a club celebration", position: "center 30%" },
  },
  {
    icon: "house",
    title: "Housing Projects",
    href: "#contact",
    text: "Housing loans and support for deserving community members.",
    image: null, // TODO: photo of a housing project
  },
  {
    icon: "book",
    title: "Magazines",
    href: "/magazines",
    text: "Our publications that inform, inspire and keep our community connected.",
    image: { src: "/img/2021-09-Putturchem-Neketr-01-1.jpg", alt: "Cover of the club magazine Puthurchem Neketr", position: "center 8%" },
  },
] as const;

export const updates = [
  {
    title: "Teachers' Convention",
    text: "A Golden Jubilee gathering that brought teachers from across the region together.",
    date: "11 Nov 2016",
    image: "/img/slider-3.jpg",
  },
  {
    title: "Founders' Day",
    text: "Remembering the young people who started the club in 1967.",
    date: "Golden Jubilee year",
    image: "/img/slider-2.jpg",
  },
];

/** Built-in photos; images uploaded in the admin panel are shown before these. */
export const defaultGallery = [
  { src: "/img/slider.jpg", alt: "Golden Jubilee group photo of club members" },
  { src: "/img/slider-2.jpg", alt: "Club members with the Director during the Golden Jubilee year" },
  { src: "/img/slider-3.jpg", alt: "Golden Jubilee Year emblem" },
  { src: "/img/2021-09-Putturchem-Neketr-01-1.jpg", alt: "Puthurchem Neketr magazine cover, September 2021" },
];

/** Issues that exist from the old site (cover only, no PDF yet). */
export const defaultMagazines = [
  { title: "Puthurchem Neketr — September 2021", date: "2021-09-01", cover: "/img/2021-09-Putturchem-Neketr-01-1.jpg" },
];

export const officeBearers = [
  { name: "Fr Alfred J Pinto", role: "Director" },
  { name: "John Mascarenhas", role: "President" },
  { name: "Michael D'Souza", role: "Hon. President" },
  { name: "Wilfred Pinto", role: "Vice President" },
  { name: "Claudius D'Souza", role: "Secretary" },
  { name: "Royce Pinto", role: "Joint Secretary" },
  { name: "Joe D'Souza", role: "Treasurer" },
  { name: "Praveen Pinto", role: "PRO" },
  { name: "Roshan Dias", role: "Sports & Cultural Secretary" },
  { name: "John Cutinha", role: "Convenor" },
];

const allFooterLinks = [
  { title: "Quick Links", links: [["/#about", "About Us"], ["/#work", "Special Activities"], ["/#work", "Housing Projects"]] },
  { title: "Media", links: [["/gallery", "Gallery"], ["/audios", "Audios"], ["/magazines", "Magazines"]] },
  { title: "Stay Updated", links: [["/#updates", "Updates"], ["/#live", "Livestream"], ["#contact", "Contact"]] },
] as const;

export const footerLinks = allFooterLinks.map((col) => ({
  ...col,
  links: col.links.filter(([href]) => showLivestream || href !== "/#live"),
}));
