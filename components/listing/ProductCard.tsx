"use client";

import Placeholder from "@/components/ui/Placeholder";
import { toggleFavourite, useWishlist } from "@/lib/cart/selections";
import { discountPercent, type Product } from "@/lib/data/products";
import { localizedProduct } from "@/lib/market";
import { useMarket } from "@/components/shop/MarketProvider";

const SWATCH_CLASS = { White: "css-4u9z0c", Black: "css-1c51k3q", Grey: "css-1d1n64j" } as const;

const HEART =
  "M16.794 3.75c1.324 0 2.568.516 3.504 1.451a4.96 4.96 0 010 7.008L12 20.508l-8.299-8.299a4.96 4.96 0 010-7.007A4.923 4.923 0 017.205 3.75c1.324 0 2.568.516 3.504 1.451l.76.76.531.531.53-.531.76-.76a4.926 4.926 0 013.504-1.451";

function Price({ product, money }: { product: Product; money: (amount: number) => string }) {
  if (!product.mrp) {
    return (
      <h3 className="css-1a142u8">
        {money(product.price)}
      </h3>
    );
  }
  return (
    <div className="css-1do65pn">
      <div className="css-ov1ktg">
        <h3 className="css-6k8kzr">
          {money(product.price)}
        </h3>
        <h3 className="css-1iowrtp">
          {money(product.mrp)}
        </h3>
      </div>
      <span className="css-1k77056">{discountPercent(product)}% off</span>
    </div>
  );
}

/** Product tile used by the listing (and reusable anywhere products are shown). */
export default function ProductCard({ product: baseProduct }: { product: Product }) {
  const { market, money } = useMarket();
  const product = localizedProduct(baseProduct, market);
  const saved = useWishlist().includes(product.slug);
  const titleId = `${product.slug}-title`;
  const subId = `${product.slug}-sub`;
  return (
    <div className="css-dy3i81">
      <div className="css-1a8n5un">
        <a href={`/shop/product/${product.slug}`} aria-labelledby={`${titleId} ${subId}`} className="css-1o8jw7q">
          <div className="css-1wz6xkv">
            <Placeholder width={357} height={357} className="plp-mweb-img css-1wobb2e" />
          </div>
          <div className="product__description css-owizmr">
            {product.isNew && (
              <div className="css-za4feu">
                <span className="css-1m6w5zx">
                  <span className="css-1ugy1vt">New</span>
                </span>
              </div>
            )}
            <div id={titleId} className="css-12xgt1">
              {product.name}
            </div>
            <div id={subId} className="css-k5ealy">
              {product.subtitle}
            </div>
            {product.mrp && (
              <div className="css-k2hk45">
                {product.colours.map((c) => (
                  <div key={c} className={SWATCH_CLASS[c]} title={c} />
                ))}
              </div>
            )}
            <Price product={product} money={money} />
          </div>
        </a>
        <button
          type="button"
          className="css-1u8c6un"
          aria-label={`Favourite ${product.name}`}
          aria-pressed={saved}
          onClick={() => toggleFavourite(product.slug)}
        >
          <span className="circle css-72m9h2">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill={saved ? "#111111" : "#FFFFFF"}>
              <path stroke="#111111" strokeWidth="1.5" d={HEART} />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
