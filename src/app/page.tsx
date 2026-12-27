
import CategoryList from "@/components/CategoryList";
import HomeProducts from "@/components/HomeProducts";
import Skeleton from "@/components/Skeleton";
import HeroBanner from "@/components/HeroBanner";
import { Suspense } from "react";
import { jsonLdScript, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata = { alternates: { canonical: "/" } };

const HomePage = async () => {




  return (
    <div className="">
      {/* Tells search engines who the shop is, where it is, and how its search works. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }} />
      <div className="mt-0 md:mt-6">
        <Suspense fallback={<Skeleton />}>
          <CategoryList />
        </Suspense>
      </div>
      <HeroBanner />
      <Suspense fallback={<Skeleton />}>
        <HomeProducts />
      </Suspense>
    </div>
  );
};

export default HomePage;