import Link from "next/link";
import Footer from "@/components/footer/Footer";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.body}>
        <h1>That page isn&apos;t here.</h1>
        <p>The link may be old or mistyped.</p>
        <Link href="/">Go to the home page</Link>
      </section>
      <Footer />
    </main>
  );
}
