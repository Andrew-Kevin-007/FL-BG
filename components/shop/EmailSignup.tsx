import { signupOptions } from "@/lib/email/subscriptions";
import { SIZES, type Product } from "@/lib/data/products";
import EmailSignupForm from "./EmailSignupForm";
import s from "./emailSignup.module.css";

export default function EmailSignup({ product }: { product?: Product }) {
  if (product && SIZES.every((size) => product.sizes.includes(size))) return null;
  const options = signupOptions(product);
  return (
    <section className={s.signup} aria-label={product ? "Stock alerts" : "Email updates"}>
      <h3>{product ? "Back-in-stock alerts" : "Email updates"}</h3>
      {options.length ? (
        <EmailSignupForm options={options} productName={product?.name} />
      ) : (
        <p>{product ? "Email alerts for unavailable sizes are currently closed." : "Sign-ups for seasonal and product updates are currently closed."}</p>
      )}
    </section>
  );
}
