import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/footer/Footer";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.body}>
        <div className={styles.code} aria-hidden="true">
          <span>4</span>
          <div className={styles.zero}>
            <Image src="/dreamer-animate.svg" alt="" fill priority unoptimized />
          </div>
          <span>4</span>
        </div>
        <h1>You dreamed up a page we haven&apos;t built.</h1>
        <p>The link may be old or mistyped.</p>
        <Link href="/">Back to the home page</Link>
      </section>
      <Footer />
    </main>
  );
}
