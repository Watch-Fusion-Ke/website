import Link from "next/link";
import { modelLinksForCategory, splitModelLinks } from "@/lib/modelLinks";

// The longer text about a category or page, shown under its products so the products come first on a phone.
const CategoryAbout = ({ heading, paragraphs, categorySlug }: { heading: string; paragraphs: string[]; categorySlug?: string }) => {
  if (paragraphs.length === 0) return null;
  const id = `${heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-heading`;
  return (
    <section aria-labelledby={id} className="border-t border-gray-200 py-8">
      <h2 id={id} className="font-display text-2xl font-bold md:text-3xl">{heading}</h2>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="mt-3 max-w-3xl leading-relaxed text-gray-700">
          {splitModelLinks(paragraph, modelLinksForCategory(categorySlug)).map((part, index) => part.href ? (
            <Link key={index} href={part.href} className="text-brand-navy underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{part.text}</Link>
          ) : part.text)}
        </p>
      ))}
    </section>
  );
};

export default CategoryAbout;
