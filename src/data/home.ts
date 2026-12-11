export interface HeroSlide {
  id: string;
  desktopImage: string;
  mobileImage: string;
  productSlug: string;
  title: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-1',
    desktopImage: 'https://api.madvira.com/uploads/hero/1789971903384-aklqbfzp.webp',
    mobileImage: 'https://api.madvira.com/uploads/hero/1789928260519-l6zcgob2.webp',
    productSlug: 'sunset-elephant',
    title: 'Sunset Elephant',
  },
  {
    id: 'hero-2',
    desktopImage: 'https://api.madvira.com/uploads/hero/1789967850408-tabw1ql2.webp',
    mobileImage: 'https://api.madvira.com/uploads/hero/1789968443311-ebg93vbe.webp',
    productSlug: 'eastern-beast-tee',
    title: 'Eastern Beast Tee',
  },
  {
    id: 'hero-3',
    desktopImage: 'https://api.madvira.com/uploads/hero/1789967855505-zg6c6vrl.webp',
    mobileImage: 'https://api.madvira.com/uploads/hero/1789928254335-r7pimsih.webp',
    productSlug: 'lunar-phoenix',
    title: 'Lunar Phoenix',
  },
  {
    id: 'hero-4',
    desktopImage: 'https://api.madvira.com/uploads/hero/1789968509119-e9kd39ui.webp',
    mobileImage: 'https://api.madvira.com/uploads/hero/1789968524692-1qbvpwpf.webp',
    productSlug: 'storm-rider',
    title: 'Storm Rider',
  },
];

export interface HomeReview {
  id: string;
  reviewerName: string;
  productName: string;
  productSlug: string;
  productImage: string;
  rating: number;
  comment: string;
}

export const HOME_REVIEWS: HomeReview[] = [
  {
    id: 'rev-1',
    reviewerName: 'Sai Kiran',
    productName: 'Lunar Phoenix',
    productSlug: 'lunar-phoenix',
    productImage: 'https://api.madvira.com/uploads/products/1789803520609-2rp4suon.webp',
    rating: 5,
    comment: 'The print looks even better in person. Really liked the overall finish.',
  },
  {
    id: 'rev-2',
    reviewerName: 'Rohit Varma',
    productName: 'Lunar Phoenix',
    productSlug: 'lunar-phoenix',
    productImage: 'https://api.madvira.com/uploads/products/1789803520609-2rp4suon.webp',
    rating: 5,
    comment: 'The design is bold without looking too loud. Got a lot of compliments.',
  },
  {
    id: 'rev-3',
    reviewerName: 'Manoj Kumar',
    productName: 'Sunset Elephant',
    productSlug: 'sunset-elephant',
    productImage: 'https://api.madvira.com/uploads/products/1789557118162-m3e9ev97.webp',
    rating: 4,
    comment: 'Nice design and good fabric quality. Comfortable for long hours.',
  },
  {
    id: 'rev-4',
    reviewerName: 'Akhil Varma',
    productName: 'Lunar Phoenix',
    productSlug: 'lunar-phoenix',
    productImage: 'https://api.madvira.com/uploads/products/1789803520609-2rp4suon.webp',
    rating: 4,
    comment: 'Good everyday T-shirt with a really interesting graphic.',
  },
];
